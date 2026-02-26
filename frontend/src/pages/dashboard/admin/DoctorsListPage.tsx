import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { RowSelectionState } from '@tanstack/react-table'
import { useReactTable, getCoreRowModel, getPaginationRowModel, getFilteredRowModel } from '@tanstack/react-table'
import { Trash2, Ban, Unlock, CheckCircle } from 'lucide-react'
import { getAdminUsers, bulkApproveOrBlock, bulkDeleteUsers, approveOrBlockUser } from '@/api/users'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { DataTable } from '@/components/dashboard/DataTable'
import { Pagination } from '@/components/dashboard/Pagination'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/routes/routePaths'
import type { User } from '@/types'
import { useAdminUserColumns } from './userColumns'
import { UsersFilters } from './components/UsersFilters'
import { BlockUserDialog } from './components/BlockUserDialog'
import { DeleteUserDialog } from './components/DeleteUserDialog'
import { toast } from '@/utils/toast'

export function DoctorsListPage() {
  const navigate = useNavigate()
  const [users, setUsers] = useState<User[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [blockDialogOpen, setBlockDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'single' | 'bulk'>('single')
  const [targetUserId, setTargetUserId] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAdminUsers({
        page,
        limit: pageSize,
        role: 'doctor',
        search: searchQuery || undefined,
      })
      setUsers(res.users)
      setTotalPages(res.totalPages)
      setTotal(res.total)
    } catch {
      setUsers([])
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchQuery])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const getSelectedIds = (): string[] => {
    if (actionType === 'single' && targetUserId) return [targetUserId]
    return Object.keys(rowSelection)
      .map((index) => users[Number(index)]?._id)
      .filter(Boolean)
  }

  const handleDelete = (userId?: string) => {
    if (userId) {
      setTargetUserId(userId)
      setActionType('single')
    } else {
      setActionType('bulk')
    }
    setDeleteDialogOpen(true)
  }

  const handleToggleBlock = (userId?: string) => {
    if (userId) {
      setTargetUserId(userId)
      setActionType('single')
    } else {
      setActionType('bulk')
    }
    setBlockDialogOpen(true)
  }

  const handleApprove = async (userId: string) => {
    try {
      await approveOrBlockUser(userId, { isApproved: true })
      toast.success('تمت الموافقة على الطبيب')
      fetchUsers()
    } catch {
      toast.error('فشل تنفيذ الموافقة')
    }
  }

  const confirmDelete = async () => {
    const ids = getSelectedIds()
    if (ids.length === 0) {
      toast.error('لم يتم تحديد أي مستخدم')
      return
    }
    try {
      await bulkDeleteUsers(ids)
      toast.success(`تم حذف ${ids.length} مستخدم بنجاح`)
      setDeleteDialogOpen(false)
      setRowSelection({})
      setTargetUserId(null)
      fetchUsers()
    } catch {
      toast.error('فشل حذف المستخدمين')
    }
  }

  const confirmToggleBlock = async () => {
    const ids = getSelectedIds()
    if (ids.length === 0) {
      toast.error('لم يتم تحديد أي مستخدم')
      return
    }
    const selectedUsers = ids.map((id) => users.find((u) => u._id === id)).filter(Boolean) as User[]
    const allBlocked = selectedUsers.every((u) => u.isBlocked)
    const allUnblocked = selectedUsers.every((u) => !u.isBlocked)
    try {
      if (allBlocked) {
        await bulkApproveOrBlock({ ids, isBlocked: false })
        toast.success(`تم فك حظر ${ids.length} مستخدم بنجاح`)
      } else if (allUnblocked) {
        await bulkApproveOrBlock({ ids, isBlocked: true })
        toast.success(`تم حظر ${ids.length} مستخدم بنجاح`)
      } else {
        toast.warning('يجب أن يكون المحددون في نفس الحالة (محظور/غير محظور)')
        return
      }
      setBlockDialogOpen(false)
      setRowSelection({})
      setTargetUserId(null)
      fetchUsers()
    } catch {
      toast.error('فشل تغيير حالة الحظر')
    }
  }

  const confirmBulkApprove = async () => {
    const ids = getSelectedIds()
    if (ids.length === 0) {
      toast.error('لم يتم تحديد أي مستخدم')
      return
    }
    try {
      await bulkApproveOrBlock({ ids, isApproved: true })
      toast.success(`تمت الموافقة على ${ids.length} طبيب`)
      setRowSelection({})
      fetchUsers()
    } catch {
      toast.error('فشل تنفيذ الموافقة')
    }
  }

  const getBlockStatus = (): boolean => {
    if (actionType === 'single' && targetUserId) {
      const u = users.find((x) => x._id === targetUserId)
      return u?.isBlocked ?? false
    }
    const selected = Object.keys(rowSelection).map((i) => users[Number(i)]).filter(Boolean) as User[]
    if (selected.length === 0) return false
    return selected.every((u) => u.isBlocked)
  }

  const selectedCount = Object.keys(rowSelection).length
  const selectedDoctors = Object.keys(rowSelection).map((i) => users[Number(i)]).filter(Boolean) as User[]
  const someUnapproved = selectedDoctors.some((u) => !u.isApproved)

  const columns = useAdminUserColumns({
    onEdit: (id) => navigate(ROUTES.ADMIN.DOCTORS_EDIT(id)),
    onDelete: handleDelete,
    onBlock: handleToggleBlock,
    onUnblock: handleToggleBlock,
    onApprove: handleApprove,
    showApproval: true,
  })

  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    state: { rowSelection },
    manualPagination: true,
    pageCount: totalPages,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="الأطباء"
        description="إدارة قائمة الأطباء"
        actionLabel="إضافة طبيب"
        onAction={() => navigate(ROUTES.ADMIN.DOCTORS_CREATE)}
      />

      {selectedCount > 0 && (
        <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 flex items-center justify-between">
          <span className="text-sm">تم تحديد {selectedCount} طبيب</span>
          <div className="flex gap-2">
            {someUnapproved && (
              <Button variant="outline" size="sm" onClick={confirmBulkApprove} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                موافقة على المحدد
              </Button>
            )}
            <Button variant="destructive" size="sm" onClick={() => handleDelete()}>
              <Trash2 className="h-4 w-4 ml-2" />
              حذف المحدد
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleToggleBlock()}
              className="flex items-center gap-2"
            >
              {selectedDoctors.every((u) => u?.isBlocked) ? (
                <>
                  <Unlock className="h-4 w-4" />
                  فك حظر المحدد
                </>
              ) : (
                <>
                  <Ban className="h-4 w-4" />
                  حظر المحدد
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      <UsersFilters
        searchQuery={searchQuery}
        onSearchChange={(v) => { setSearchQuery(v); setPage(1) }}
        searchPlaceholder="البحث بالاسم أو البريد..."
      />

      {loading ? (
        <Loading />
      ) : (
        <DataTable
          table={table}
          getRowClassName={(row) => (row.original.isBlocked ? 'bg-red-500/10' : '')}
        />
      )}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        totalItems={total}
      />

      <DeleteUserDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        actionType={actionType}
        selectedCount={actionType === 'bulk' ? selectedCount : 1}
        onConfirm={confirmDelete}
      />
      <BlockUserDialog
        open={blockDialogOpen}
        onOpenChange={setBlockDialogOpen}
        actionType={actionType}
        selectedCount={actionType === 'bulk' ? selectedCount : 1}
        isBlocked={getBlockStatus()}
        onConfirm={confirmToggleBlock}
      />
    </div>
  )
}
