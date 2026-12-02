import { useState, useEffect } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import type { RootState, AppDispatch } from '../../../redux/store';
import {
  fetchClasses,
  addClass,
  editClass,
  removeClass,
  importClasses,
} from '../../../redux/slices/classSlice';
import ImportPanel from '../../../common/import/ImportPanel';
import useImportParam from '../../../common/import/useImportParam';
import type { ImportColumn } from '../../../common/import/readSheet';
import type { ImportCheck } from '../../../common/import/importTypes';
import { fetchDashboard } from '../../../redux/slices/dashboardSlice';
import { fetchStudents } from '../../../redux/slices/studentSlice';
import {
  assignSubjectsToClass,
  fetchSubjects,
} from '../../../redux/slices/subjectSlice';
import type { Class, ClassFormValues } from './@types/class.d';
import AssignToClasses from '../Subjects/Partial/AssignToClasses';
import ClassListing from './Partials/ClassListing';
import ClassDialog from './Partials/ClassDialog';
import FilterBar from '../../../common/FilterBar';
import LoadError from '../../../common/LoadError';
import DeleteDialog from '../../../common/Dialogs/DeleteDialog/DeleteDialog';

const IMPORT_COLUMNS: ImportColumn<'name'>[] = [
  {
    field: 'name',
    label: 'Class name',
    aliases: ['Class', 'Grade', 'Name'],
    required: true,
    example: '9th',
  },
];

export default function ClassesManagement() {
  const dispatch = useDispatch<AppDispatch>();
  const { classes, loading, loadError } = useSelector(
    (state: RootState) => state.classes
  );
  const {
    students,
    loading: studentsLoading,
    loadError: studentsError,
  } = useSelector((state: RootState) => state.students);
  const {
    subjects,
    loading: subjectsLoading,
    loadError: subjectsError,
  } = useSelector((state: RootState) => state.subjects);
  const [assignClass, setAssignClass] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [classToDelete, setClassToDelete] = useState<Class | null>(null);
  const [importing, setImporting] = useImportParam();

  const checkImport: ImportCheck<'name'> = async (rows, dryRun) => {
    const result = await dispatch(importClasses({ rows, dryRun }));
    return importClasses.fulfilled.match(result)
      ? { ok: true, ...result.payload }
      : { ok: false, message: result.payload as string };
  };

  useEffect(() => {
    dispatch(fetchClasses());
    dispatch(fetchStudents());
    dispatch(fetchSubjects());
  }, [dispatch]);

  const filteredClasses = classes.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = () => {
    setEditingClass(null);
    setOpenDialog(true);
  };

  const handleEdit = (cls: Class) => {
    setEditingClass(cls);
    setOpenDialog(true);
  };

  const handleDeleteAsk = (cls: Class) => {
    setClassToDelete(cls);
  };

  const handleDeleteConfirm = async () => {
    if (!classToDelete) return;
    const result = await dispatch(removeClass(classToDelete.externalId));
    if (removeClass.fulfilled.match(result)) {
      toast.success(result.payload.message);
    } else {
      toast.error((result.payload as string) || 'Failed to delete class');
    }
    setClassToDelete(null);
  };

  const handleSave = async (values: ClassFormValues, subjectIds: string[]) => {
    const result = editingClass
      ? await dispatch(
          editClass({ externalId: editingClass.externalId, data: values })
        )
      : await dispatch(addClass(values));

    if (
      !addClass.fulfilled.match(result) &&
      !editClass.fulfilled.match(result)
    ) {
      // Panel stays open so what was typed isn't lost
      toast.error((result.payload as string) || 'Failed to save class');
      return;
    }

    const assigned = subjects
      .filter((s) =>
        s.classes?.some((c) => c.externalId === editingClass?.externalId)
      )
      .map((s) => s.externalId);
    const changed =
      assigned.length !== subjectIds.length ||
      assigned.some((id) => !subjectIds.includes(id));

    if (changed && subjectIds.length > 0) {
      const assignment = await dispatch(
        assignSubjectsToClass({
          classId: result.payload.class.externalId,
          subjectIds,
        })
      );
      if (assignSubjectsToClass.rejected.match(assignment)) {
        toast.error(
          'The class saved, but its subjects did not. Use Assign subjects to try again'
        );
        setOpenDialog(false);
        return;
      }
      dispatch(fetchDashboard());
    }

    toast.success(result.payload.message);
    setOpenDialog(false);
  };

  return (
    <Stack spacing={2}>
      <FilterBar>
        <TextField
          size="small"
          placeholder="Search classes"
          slotProps={{ htmlInput: { 'aria-label': 'Search classes' } }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 220 }}
        />
        <Button
          variant="outlined"
          startIcon={<UploadFileIcon />}
          onClick={() => setImporting(true)}
          sx={{ flex: 'none' }}
        >
          Import
        </Button>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
          sx={{ flex: 'none' }}
        >
          Add class
        </Button>
      </FilterBar>

      {loadError && (
        <LoadError
          message={loadError}
          onRetry={() => dispatch(fetchClasses())}
        />
      )}

      {studentsError && (
        <LoadError
          message={studentsError}
          onRetry={() => dispatch(fetchStudents())}
        />
      )}

      {subjectsError && (
        <LoadError
          message={subjectsError}
          onRetry={() => dispatch(fetchSubjects())}
        />
      )}

      <ClassListing
        rows={filteredClasses}
        loading={loading}
        searching={search.trim() !== ''}
        failed={Boolean(loadError)}
        countsReady={
          !studentsLoading &&
          !subjectsLoading &&
          !studentsError &&
          !subjectsError
        }
        studentCount={(cls) =>
          students.filter((s) => s.class?.externalId === cls.externalId).length
        }
        subjectCount={(cls) =>
          subjects.filter((s) =>
            s.classes?.some((c) => c.externalId === cls.externalId)
          ).length
        }
        onEdit={handleEdit}
        onDelete={handleDeleteAsk}
        onAssign={(cls) => setAssignClass(cls.externalId)}
      />

      <AssignToClasses
        open={assignClass !== null}
        initialClassId={assignClass ?? undefined}
        onClose={() => setAssignClass(null)}
        allSubjects={subjects}
      />

      <ClassDialog
        open={openDialog}
        initial={editingClass}
        subjects={subjects}
        subjectsLoading={subjectsLoading}
        onClose={() => setOpenDialog(false)}
        onSave={handleSave}
      />

      <ImportPanel
        open={importing}
        onClose={() => setImporting(false)}
        title="Import classes"
        noun={['class', 'classes']}
        columns={IMPORT_COLUMNS}
        templateName="Classes template.xlsx"
        intro="Add many classes at once from an Excel or CSV file, one class per row. Classes already in the app are skipped."
        check={checkImport}
        onImported={(message) => {
          toast.success(message);
          setImporting(false);
          dispatch(fetchDashboard());
        }}
      />

      <DeleteDialog
        open={!!classToDelete}
        title="Delete class?"
        subtitle={`Are you sure you want to delete class "${classToDelete?.name}"? A class with students or marks can't be deleted. This action cannot be undone.`}
        onCancel={() => setClassToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />
    </Stack>
  );
}
