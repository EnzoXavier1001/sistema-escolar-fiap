import type { IStudent } from 'src/@types/Student';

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
import Swal from 'sweetalert2';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { TableNoData } from '../table-no-data';
import { CourseTableRow } from '../course-table-row';
import { CourseTableHead } from '../course-table-head';
import { TableEmptyRows } from '../table-empty-rows';
import { CourseTableToolbar } from '../course-table-toolbar';
import { emptyRows, applyFilter, getComparator } from '../utils';
import { CourseService } from 'src/services/courses';
import { ICourse } from 'src/@types/Course';
import { useAuth } from 'src/hooks/useAuth';
import { get } from 'http';
// ----------------------------------------------------------------------

export function CourseView() {
  const { token } = useAuth();
  const table = useTable();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<ICourse[]>([]);

  const [filterName, setFilterName] = useState('');

  const dataFiltered: ICourse[] = applyFilter({
    inputData: courses,
    comparator: getComparator(table.order, table.orderBy),
    filterName,
  });

  const notFound = !dataFiltered.length && !!filterName;

      async function getCourses() {
      const { data } = await CourseService.getAll();
      console.log(data)
      setCourses(data);
    }

  useEffect(() => {
    getCourses()
  }, []);

  async function handleDelete(id: string) {
  try {
    await CourseService.delete(id, token!);
    Swal.fire('Sucesso', 'Curso excluído com sucesso!', 'success');
    getCourses();
  } catch (error) {
    Swal.fire('Erro', 'Não foi possível excluir o curso.', 'error');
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
          Cursos
        </Typography>
        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => navigate('/courses/new')}
        >
          Novo
        </Button>
      </Box>

      <Card>
        <CourseTableToolbar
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
              <CourseTableHead
                order={table.order}
                orderBy={table.orderBy}
                rowCount={courses.length}
                numSelected={table.selected.length}
                onSort={table.onSort}
                onSelectAllRows={(checked) =>
                  table.onSelectAllRows(
                    checked,
                    courses.map((course) => course.idCurso)
                  )
                }
                headLabel={[
                  { id: 'idCurso', label: 'Código' },
                  { id: 'tituloCurso', label: 'Título' },
                  { id: 'conteudoCurso', label: 'Conteúdo' },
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
                    <CourseTableRow
                      key={row.idCurso}
                      row={row}
                      handleDelete={handleDelete}
                      selected={table.selected.includes(row.idCurso)}
                      onSelectRow={() => table.onSelectRow(row.idCurso)}
                    />
                  ))}

                <TableEmptyRows
                  height={68}
                  emptyRows={emptyRows(table.page, table.rowsPerPage, courses.length)}
                />

                {notFound && <TableNoData searchQuery={filterName} />}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>

        <TablePagination
          component="div"
          page={table.page}
          count={courses.length}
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
