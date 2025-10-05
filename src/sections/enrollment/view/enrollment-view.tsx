
import type { IEnrollment } from 'src/@types/Enrollment';

import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { useAuth } from 'src/hooks/useAuth';

import { DashboardContent } from 'src/layouts/dashboard';
import { EnrollmentService } from 'src/services/enrollment';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { TableNoData } from '../table-no-data';
import { TableEmptyRows } from '../table-empty-rows';
import { EnrollmentTableRow} from '../enrollment-table-row';
import { EnrollmentTableHead } from '../enrollment-table-head';
import { emptyRows, applyFilter, getComparator } from '../utils';
import { EnrollmentTableToolbar } from '../enrollment-table-toolbar';

export function EnrollmentView() {
  const { token } = useAuth();
  const table = useTable();
  const navigate = useNavigate();

  const [enrollments, setEnrollments] = useState<IEnrollment[]>([]);

  const [filterName, setFilterName] = useState('');

  const dataFiltered: IEnrollment[] = applyFilter({
    inputData: enrollments,
    comparator: getComparator(table.order, table.orderBy),
    filterName,
  });

  const notFound = !dataFiltered.length && !!filterName;

      async function getEnrollments() {
      const { data } = await EnrollmentService.getAll(token!);
      console.log(data)
      setEnrollments(data);
    }

  useEffect(() => {
    getEnrollments()
  }, []);

  async function handleDelete(id: string) {
  try {
    await EnrollmentService.delete(id, token!);
    Swal.fire('Sucesso', 'Matrícula excluída com sucesso!', 'success');
    getEnrollments();
  } catch (error) {
    Swal.fire('Erro', 'Não foi possível excluir a matrícula.', 'error');
  }
}

  return (
    <DashboardContent>
      <Box
        sx={{
          mb: 5,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Matrícula
        </Typography>
        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => navigate('/enrollments/new')}
        >
          Novo
        </Button>
      </Box>

      <Card>
        <EnrollmentTableToolbar
          numSelected={table.selected.length}
          filterName={filterName}
          onFilterName={(event: React.ChangeEvent<HTMLInputElement>) => {
            setFilterName(event.target.value);
            table.onResetPage();
          }}
        />

        <Scrollbar>
          <TableContainer sx={{ overflow: 'unset' }}>
            <Table sx={{ minWidth: 800 }}>
              <EnrollmentTableHead
                order={table.order}
                orderBy={table.orderBy}
                rowCount={enrollments.length}
                numSelected={table.selected.length}
                onSort={table.onSort}
                onSelectAllRows={(checked) =>
                  table.onSelectAllRows(
                    checked,
                    enrollments.map((enrollment) => enrollment.idMatricula)
                  )
                }
                headLabel={[
                  { id: 'idMatricula', label: 'Código' },
                  { id: 'curso.tituloCurso', label: 'Curso' },
                  { id: 'aluno.nomeAluno', label: 'Aluno' },
                  { id: 'actions', label: '' },
                ]}
              />
              <TableBody>
                {dataFiltered
                  .slice(
                    table.page * table.rowsPerPage,
                    table.page * table.rowsPerPage + table.rowsPerPage
                  )
                  .map((row) => (
                    <EnrollmentTableRow
                      key={row.idMatricula}
                      row={row}
                      handleDelete={handleDelete}
                      selected={table.selected.includes(row.idMatricula)}
                      onSelectRow={() => table.onSelectRow(row.idMatricula)}
                    />
                  ))}

                <TableEmptyRows
                  height={68}
                  emptyRows={emptyRows(table.page, table.rowsPerPage, enrollments.length)}
                />

                {notFound && <TableNoData searchQuery={filterName} />}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>

        <TablePagination
          component="div"
          page={table.page}
          count={enrollments.length}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          rowsPerPageOptions={[5, 10, 25]}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

export function useTable() {
  const [page, setPage] = useState(0);
  const [orderBy, setOrderBy] = useState('name');
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [selected, setSelected] = useState<string[]>([]);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  const onSort = useCallback(
    (id: string) => {
      const isAsc = orderBy === id && order === 'asc';
      setOrder(isAsc ? 'desc' : 'asc');
      setOrderBy(id);
    },
    [order, orderBy]
  );

  const onSelectAllRows = useCallback((checked: boolean, newSelecteds: string[]) => {
    if (checked) {
      setSelected(newSelecteds);
      return;
    }
    setSelected([]);
  }, []);

  const onSelectRow = useCallback(
    (inputValue: string) => {
      const newSelected = selected.includes(inputValue)
        ? selected.filter((value) => value !== inputValue)
        : [...selected, inputValue];

      setSelected(newSelected);
    },
    [selected]
  );

  const onResetPage = useCallback(() => {
    setPage(0);
  }, []);

  const onChangePage = useCallback((event: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const onChangeRowsPerPage = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setRowsPerPage(parseInt(event.target.value, 10));
      onResetPage();
    },
    [onResetPage]
  );

  return {
    page,
    order,
    onSort,
    orderBy,
    selected,
    rowsPerPage,
    onSelectRow,
    onResetPage,
    onChangePage,
    onSelectAllRows,
    onChangeRowsPerPage,
  };
}
