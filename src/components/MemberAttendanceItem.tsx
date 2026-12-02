import { Avatar, ListItem, ListItemAvatar, ListItemText, Switch } from '@mui/material';

import type { Member } from '../services/types';

type MemberAttendanceItemProps = {
  member: Member;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function MemberAttendanceItem({ checked, member, onChange }: MemberAttendanceItemProps) {
  return (
    <ListItem
      disablePadding
      secondaryAction={
        <Switch
          edge="end"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          color="primary"
        />
      }
      sx={{
        mb: 1.5,
        px: 2,
        py: 1.5,
        border: '1px solid #c7cfd6',
        borderRadius: 2,
        bgcolor: 'background.paper',
      }}
    >
      <ListItemAvatar>
        <Avatar src={member.photo_url ?? undefined} alt={member.name}>
          {member.name.charAt(0)}
        </Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={member.name}
        secondary={member.category}
        primaryTypographyProps={{ fontWeight: 800, color: 'text.primary' }}
        secondaryTypographyProps={{ fontWeight: 700, color: 'text.secondary' }}
        sx={{ pr: 7, minWidth: 0, overflowWrap: 'anywhere' }}
      />
    </ListItem>
  );
}
