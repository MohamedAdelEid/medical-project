import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { RowSelectionState } from '@tanstack/react-table'
import { useReactTable, getCoreRowModel, getFilteredRowModel } from '@tanstack/react-table'
import { Trash2 } from 'lucide-react'
import { getSpecialties, deleteSpecialty } from '@/api/specialties'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { DataTable } from '@/components/dashboard/DataTable'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/routes/routePaths'
import type { Specialty } from '@/types'
import { useSpecialtyColumns } from '@/pages/dashboard/admin/specialtyColumns'
import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog'
import { toast } from '@/utils/toast'

export function SpecialtiesListPage() {
  const navigate = useNavigate()
  const [list, setList] = useState<Specialty[]>([])
  const [loading, setLoading] = useState(false)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'single' | 'bulk'>('single')
  const [targetId, setTargetId] = useState<string | null>(null)

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getSpecialties()
      setList(Array.isArray(data) ? data : [])
    } catch {
      setList([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  const getSelectedIds = (): string[] => {
    if (actionType === 'single' && targetId) return [targetId]
    return Object.keys(rowSelection)
      .map((index) => list[Number(index)]?._id)
      .filter(Boolean)
  }

  const handleDelete = (id?: string) => {
    if (id) {
      setTargetId(id)
      setActionType('single')
    } else {
      setActionType('bulk')
    }
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    const ids = getSelectedIds()
    if (ids.length === 0) {
      toast.error('لم يتم تحديد أي تخصص')
      return
    }
    try {
      for (const id of ids) {
        await deleteSpecialty(id)
      }
      toast.success(`تم حذف ${ids.length} تخصص بنجاح`)
      setDeleteDialogOpen(false)
      setRowSelection({})
      setTargetId(null)
      fetchList()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الحذف')
    }
  }

  const selectedCount = Object.keys(rowSelection).length
  const columns = useSpecialtyColumns({
    onEdit: (id: string) => navigate(ROUTES.ADMIN.SPECIALTIES_EDIT(id)),
    onDelete: handleDelete,
  })

  const table = useReactTable({
    data: list,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    state: { rowSelection },
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="التخصصات"
        description="إدارة التخصصات الطبية"
        actionLabel="إضافة تخصص"
        onAction={() => navigate(ROUTES.ADMIN.SPECIALTIES_CREATE)}
      />

      {selectedCount > 0 && (
        <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 flex items-center justify-between">
          <span className="text-sm">تم تحديد {selectedCount} تخصص</span>
          <Button variant="destructive" size="sm" onClick={() => handleDelete()}>
            <Trash2 className="h-4 w-4 ml-2" />
            حذف المحدد
          </Button>
        </div>
      )}

      {loading ? (
        <Loading />
      ) : (
        <DataTable table={table} />
      )}

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        actionType={actionType}
        selectedCount={actionType === 'bulk' ? selectedCount : 1}
        entityName="تخصص"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
