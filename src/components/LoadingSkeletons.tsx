import { Box, Card, Skeleton, Stack } from '@mui/material';

export function ListPageSkeleton() {
  return (
    <Stack spacing={2}>
      <Card variant="outlined" sx={{ p: 2, borderColor: '#d7dee8' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Skeleton variant="rounded" height={54} sx={{ flex: 1 }} />
          <Skeleton variant="rounded" width={180} height={54} />
          <Skeleton variant="rounded" width={180} height={54} />
        </Stack>
      </Card>
      {[1, 2, 3, 4].map((item) => (
        <Card key={item} variant="outlined" sx={{ p: 2.5, borderColor: '#d7dee8' }}>
          <Stack direction="row" spacing={2.5} alignItems="center">
            <Skeleton variant="rounded" width={72} height={72} />
            <Box flex={1}>
              <Skeleton width="42%" height={30} />
              <Skeleton width="70%" height={24} />
            </Box>
            <Skeleton variant="rounded" width={128} height={40} />
          </Stack>
        </Card>
      ))}
    </Stack>
  );
}

export function DetailPageSkeleton() {
  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ p: 3, borderColor: '#d7dee8' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }}>
          <Skeleton variant="rounded" width={112} height={112} />
          <Box flex={1}>
            <Skeleton width="55%" height={42} />
            <Skeleton width="38%" height={26} />
          </Box>
          <Skeleton variant="rounded" width={150} height={48} />
        </Stack>
      </Card>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        {[1, 2].map((item) => (
          <Card key={item} variant="outlined" sx={{ flex: 1, p: 3, borderColor: '#d7dee8' }}>
            <Skeleton width="45%" height={34} />
            <Stack spacing={1.25} mt={2}>
              <Skeleton variant="rounded" height={54} />
              <Skeleton variant="rounded" height={54} />
              <Skeleton variant="rounded" height={54} />
            </Stack>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}

export function FormPageSkeleton() {
  return (
    <Stack spacing={3} maxWidth={920}>
      {[1, 2, 3].map((item) => (
        <Card key={item} variant="outlined" sx={{ p: 3, borderColor: '#d7dee8' }}>
          <Skeleton width="35%" height={34} />
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} mt={3}>
            <Skeleton variant="rounded" height={56} sx={{ flex: 1 }} />
            <Skeleton variant="rounded" height={56} sx={{ flex: 1 }} />
          </Stack>
        </Card>
      ))}
    </Stack>
  );
}
