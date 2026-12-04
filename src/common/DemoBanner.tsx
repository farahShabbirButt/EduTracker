import { Alert } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

// Shown inside the portal on the public demo only
export default function DemoBanner() {
  const demoMode = useSelector(
    (state: RootState) => state.config.config.demoMode
  );
  if (!demoMode) return null;
  return (
    <Alert severity="info" sx={{ mb: 1.5 }}>
      This is a demo with made-up students and a made-up school. Try anything:
      it goes back to the sample data every few hours. Changing the login is
      switched off.
    </Alert>
  );
}
