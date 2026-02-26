import { useState, useCallback, useEffect } from 'react'
import { useReactTable, getCoreRowModel, getPaginationRowModel, getFilteredRowModel } from '@tanstack/react-table'
import { getAdminUsers } from '@/api/users'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { DataTable } from '@/components/dashboard/DataTable'
import { Pagination } from '@/components/dashboard/Pagination'
import { Loading } from '@/components/dashboard/Loading'
import type { User } from '@/types'
import { useUserColumns } from './userColumns'

export function UsersListPage() {
  const [users, setUsers] = useState<User[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAdminUsers({ page, limit: pageSize })
      setUsers(res.users)
      setTotalPages(res.totalPages)
      setTotal(res.total)
    } catch {
      setUsers([])
    } finally {
      setLoading(false)
    }
  }, [page, pageSize])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const columns = useUserColumns({ onRefresh: fetchUsers })
  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    manualPagination: true,
    pageCount: totalPages,
  })

  return (
    <div className="space-y-6">
      <PageHeader title="المستخدمين" description="إدارة المستخدمين" />
      {loading ? <Loading /> : <DataTable table={table} />}
      <Pagination currentPage={page} totalPages={totalPages} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} totalItems={total} />
    </div>
  )
}
