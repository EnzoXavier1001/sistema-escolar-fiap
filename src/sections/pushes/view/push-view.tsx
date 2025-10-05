
import type { IPush } from 'src/@types/Push';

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

import { PushesService } from 'src/services/pushes';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { TableNoData } from '../table-no-data';
import { TableEmptyRows } from '../table-empty-rows';
import { EnrollmentTableRow} from '../push-table-row';
import { EnrollmentTableHead } from '../push-table-head';
import { EnrollmentTableToolbar } from '../push-table-toolbar';
import { emptyRows, applyFilter, getComparator } from '../utils';

export function PushesView() {
  const { token } = useAuth();
  const table = useTable();
  const navigate = useNavigate();

  const [pushes, setPushes] = useState<IPush[]>([]);

  const [filterName, setFilterName] = useState('');

  const dataFiltered: IPush[] = applyFilter({
    inputData: pushes,
    comparator: getComparator(table.order, table.orderBy),
    filterName,
  });

  const notFound = !dataFiltered.length && !!filterName;

      async function getPushes() {
      const { data } = await PushesService.getAll(token!);
      console.log(data)
      setPushes(data);
    }

  useEffect(() => {
    getPushes()
  }, []);

  async function handleDelete(id: string) {
  try {
    await PushesService.delete(id, token!);
    Swal.fire('Sucesso', 'Envio excluído com sucesso!', 'success');
    getPushes();
  } catch (error) {
    Swal.fire('Erro', 'Não foi possível excluir o envio.', 'error');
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
          Lista de envios
        </Typography>
        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => navigate('/pushes/new')}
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
                rowCount={pushes.length}
                numSelected={table.selected.length}
                onSort={table.onSort}
                onSelectAllRows={(checked) =>
                  table.onSelectAllRows(
                    checked,
                    pushes.map((push) => push.idPush)
                  )
                }
                headLabel={[
                  { id: 'curso.tituloCurso', label: 'Curso' },
                  { id: 'push_to_send.para_toda_turma', label: 'Envio coletivo' },
                  { id: 'push_to_send.enviado', label: 'Enviado' },
                  { id: 'ativo', label: 'Ativo' },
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
                      key={row.idPush}
                      row={row}
                      handleDelete={handleDelete}
                      selected={table.selected.includes(row.idPush)}
                      onSelectRow={() => table.onSelectRow(row.idPush)}
                    />
                  ))}

                <TableEmptyRows
                  height={68}
                  emptyRows={emptyRows(table.page, table.rowsPerPage, pushes.length)}
                />

                {notFound && <TableNoData searchQuery={filterName} />}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>

        <TablePagination
          component="div"
          page={table.page}
          count={pushes.length}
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
