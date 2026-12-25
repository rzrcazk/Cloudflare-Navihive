import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import MovieOutlined from '@mui/icons-material/MovieOutlined';
import HubOutlined from '@mui/icons-material/HubOutlined';
import HandymanOutlined from '@mui/icons-material/HandymanOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';

// 识别原有分组标记，保持备份和导入格式不变。
const icons = new Map([
  ['🤖', AutoAwesomeOutlined],
  ['🎬', MovieOutlined],
  ['🌐', HubOutlined],
  ['🧰', HandymanOutlined],
  ['💬', ForumOutlined],
]);

export function splitGroupName(name: string) {
  const [marker] = name.split(/\s+/, 1);
  const Icon = marker && icons.get(marker);
  if (!Icon || marker === name) return { Icon: FolderOutlined, label: name, prefix: '' };
  return { Icon, label: name.slice(marker.length).trimStart(), prefix: marker + ' ' };
}
