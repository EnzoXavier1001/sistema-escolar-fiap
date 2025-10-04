import type { IStudent } from 'src/@types/Student';

import { useState, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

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

import { useAuth } from 'src/hooks/useAuth';

import { StudentService } from 'src/services/student';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type UserTableRowProps = {
  row: IStudent;
  selected: boolean;
  onSelectRow: () => void;
};

export function UserTableRow({ row, selected, onSelectRow }: UserTableRowProps) {
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const navigate = useNavigate();
  const { token } =  useAuth();

  const handleOpenPopover = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenPopover(event.currentTarget);
  }, []);

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  const handleOpenDialog = () => {
    setOpenDialog(true);
    handleClosePopover();
  };

  const handleCloseDialog = () => setOpenDialog(false);

  const handleConfirmInactivate = async() => {
    try {
      await StudentService.delete(row.idAluno, token!);
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to inactivate student:', error);
    }
  };

  return (
    <>
      <TableRow hover tabIndex={-1} role="checkbox" selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox disableRipple checked={selected} onChange={onSelectRow} />
        </TableCell>

        <TableCell component="th" scope="row">
          {row.idAluno}
        </TableCell>

        <TableCell>{row.nomeAluno}</TableCell>
        <TableCell>{row.emailAluno}</TableCell>

        <TableCell align="right">
          <IconButton onClick={handleOpenPopover}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      {/* Popover do menu */}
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
            to={`/students/edit/${row.idAluno}`}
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

      {/* Modal de confirmação */}
      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Deseja realmente inativar este aluno?</DialogTitle>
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
