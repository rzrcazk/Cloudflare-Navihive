import { Box } from '@mui/material';
import { splitGroupName } from '../utils/groupIcon';

export function GroupLabel({ name }: { name: string }) {
  const { Icon, label } = splitGroupName(name);
  return (
    <Box
      component='span'
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.9, verticalAlign: 'middle' }}
    >
      <Icon color='primary' sx={{ fontSize: '1.16em' }} />
      {label}
    </Box>
  );
}
