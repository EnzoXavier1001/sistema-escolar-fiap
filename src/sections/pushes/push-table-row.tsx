import type { IPush } from 'src/@types/Push';

import { NavLink } from 'react-router-dom';
import { useState, useCallback } from 'react';

import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import MenuList from '@mui/material/MenuList';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type EnrollmentTableRowProps = {
  row: IPush;
  selected: boolean;
  onSelectRow: () => void;
  handleDelete: (id: string) => void;
};

export function EnrollmentTableRow({
  row,
  selected,
  onSelectRow,
  handleDelete,
}: EnrollmentTableRowProps) {
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
  const [openDialog, setOpenDialog] = useState(false);

  const handleOpenPopover = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setOpenPopover(event.currentTarget);
    },
    []
  );

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  const handleOpenDialog = () => {
    setOpenDialog(true);
    handleClosePopover();
  };

  const handleCloseDialog = () => setOpenDialog(false);

  const handleConfirmInactivate = async () => {
    try {
      handleDelete(String(row.idPush));
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to inactivate push:', error);
    }
  };

  const renderYesNoButton = (value: boolean) => (
    <Button
      variant="contained"
      size="small"
      disableElevation
      sx={{
        bgcolor: value ? 'rgba(0,128,0,0.1)' : 'rgba(255,0,0,0.1)',
        color: value ? '#006400' : '#b71c1c',
        fontWeight: 600,
        textTransform: 'none',
        minWidth: 50,
        '&:hover': {
          bgcolor: value ? 'rgba(0,128,0,0.2)' : 'rgba(255,0,0,0.2)',
        },
      }}
    >
      {value ? 'Sim' : 'Não'}
    </Button>
  );

  return (
    <>
      <TableRow hover tabIndex={-1} role="checkbox" selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox disableRipple checked={selected} onChange={onSelectRow} />
        </TableCell>

        <TableCell component="th" scope="row">
          {row.curso.tituloCurso}
        </TableCell>

        <TableCell>
          {Array.isArray(row.push_to_send) && row.push_to_send.length > 0
            ? renderYesNoButton(row.push_to_send[0].para_toda_turma)
            : renderYesNoButton(false)}
        </TableCell>

        <TableCell>
          {Array.isArray(row.push_to_send) && row.push_to_send.length > 0
            ? renderYesNoButton(row.push_to_send[0].enviado)
            : renderYesNoButton(false)}
        </TableCell>

        <TableCell>{renderYesNoButton(row.ativo)}</TableCell>

        <TableCell align="right">
          <IconButton onClick={handleOpenPopover}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      <Popover
        open={!!openPopover}
        anchorEl={openPopover}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuList
          disablePadding
          sx={{
            p: 0.5,
            gap: 0.5,
            width: 140,
            display: 'flex',
            flexDirection: 'column',
            [`& .${menuItemClasses.root}`]: {
              px: 1,
              gap: 2,
              borderRadius: 0.75,
              [`&.${menuItemClasses.selected}`]: { bgcolor: 'action.selected' },
            },
          }}
        >
          <MenuItem
            component={NavLink}
            to={`/pushes/edit/${row.idPush}`}
            sx={{ color: 'error.main' }}
          >
            <Iconify icon="solar:pen-bold" />
            Editar
          </MenuItem>

          <MenuItem onClick={handleOpenDialog}>
            <Iconify icon="solar:trash-bin-trash-bold" />
            Inativar
          </MenuItem>
        </MenuList>
      </Popover>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Deseja realmente inativar este curso?</DialogTitle>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleConfirmInactivate} color="error">
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
