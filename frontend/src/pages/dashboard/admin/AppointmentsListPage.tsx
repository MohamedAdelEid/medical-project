import { useState, useCallback, useEffect } from 'react'
import type { RowSelectionState } from '@tanstack/react-table'
import { useReactTable, getCoreRowModel, getPaginationRowModel, getFilteredRowModel } from '@tanstack/react-table'
import { CheckCircle, XCircle, Trash2 } from 'lucide-react'
import {
  getAdminAppointments,
  bulkUpdateAppointments,
  bulkDeleteAppointments,
  updateAppointmentStatus,
  type AppointmentListItem,
} from '@/api/users'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { DataTable } from '@/components/dashboard/DataTable'
import { Pagination } from '@/components/dashboard/Pagination'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { useAppointmentColumns } from './appointmentColumns'
import { AppointmentsFilters } from './components/AppointmentsFilters'
import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog'
import { toast } from '@/utils/toast'

export function AppointmentsListPage() {
  const [appointments, setAppointments] = useState<AppointmentListItem[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAdminAppointments({
        page,
        limit: pageSize,
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: searchQuery || undefined,
      })
      setAppointments(res.appointments ?? [])
      setTotalPages(res.totalPages)
      setTotal(res.total)
    } catch {
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, statusFilter, searchQuery])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const getSelectedIds = (): string[] =>
    Object.keys(rowSelection)
      .map((index) => appointments[Number(index)]?._id)
      .filter(Boolean)

  const handleConfirmOne = async (id: string) => {
    try {
      await updateAppointmentStatus(id, 'confirmed')
      toast.success('تم تأكيد الموعد')
      fetchAppointments()
    } catch {
      toast.error('فشل التأكيد')
    }
  }

  const handleCancelOne = async (id: string) => {
    try {
      await updateAppointmentStatus(id, 'cancelled')
      toast.success('تم إلغاء الموعد')
      fetchAppointments()
    } catch {
      toast.error('فشل الإلغاء')
    }
  }

  const confirmDelete = async () => {
    const ids = getSelectedIds()
    if (ids.length === 0) {
      toast.error('لم يتم تحديد أي موعد')
      setDeleteDialogOpen(false)
      return
    }
    try {
      await bulkDeleteAppointments(ids)
      toast.success(`تم حذف ${ids.length} موعد بنجاح`)
      setDeleteDialogOpen(false)
      setRowSelection({})
      fetchAppointments()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الحذف')
    }
  }

  const handleBulkConfirm = async () => {
    const ids = getSelectedIds()
    if (ids.length === 0) {
      toast.error('لم يتم تحديد أي موعد')
      return
    }
    try {
      await bulkUpdateAppointments(ids, 'confirmed')
      toast.success(`تم تأكيد ${ids.length} موعد`)
      setRowSelection({})
      fetchAppointments()
    } catch {
      toast.error('فشل التأكيد')
    }
  }

  const handleBulkCancel = async () => {
    const ids = getSelectedIds()
    if (ids.length === 0) {
      toast.error('لم يتم تحديد أي موعد')
      return
    }
    try {
      await bulkUpdateAppointments(ids, 'cancelled')
      toast.success(`تم إلغاء ${ids.length} موعد`)
      setRowSelection({})
      fetchAppointments()
    } catch {
      toast.error('فشل الإلغاء')
    }
  }

  const selectedCount = Object.keys(rowSelection).length

  const columns = useAppointmentColumns({
    onConfirm: handleConfirmOne,
    onCancel: handleCancelOne,
    onDelete: (id) => {
      const idx = appointments.findIndex((a) => a._id === id)
      if (idx >= 0) {
        setRowSelection({ [idx]: true })
        setDeleteDialogOpen(true)
      }
    },
  })

  const table = useReactTable({
    data: appointments,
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
      <PageHeader title="المواعيد" description="إدارة جميع المواعيد" />

      {selectedCount > 0 && (
        <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 flex items-center justify-between">
          <span className="text-sm">تم تحديد {selectedCount} موعد</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleBulkConfirm} className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              تأكيد المحدد
            </Button>
            <Button variant="outline" size="sm" onClick={handleBulkCancel} className="flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              إلغاء المحدد
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setDeleteDialogOpen(true)}>
              <Trash2 className="h-4 w-4 ml-2" />
              حذف المحدد
            </Button>
          </div>
        </div>
      )}

      <AppointmentsFilters
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onSearchChange={(v) => { setSearchQuery(v); setPage(1) }}
        onStatusChange={(v) => { setStatusFilter(v); setPage(1) }}
      />

      {loading ? (
        <Loading />
      ) : (
        <DataTable table={table} />
      )}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        totalItems={total}
      />

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open)
          if (!open) setRowSelection({})
        }}
        actionType={selectedCount > 1 ? 'bulk' : 'single'}
        selectedCount={selectedCount || 1}
        entityName="موعد"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
