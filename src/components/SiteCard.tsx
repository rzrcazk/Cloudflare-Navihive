// src/components/SiteCard.tsx
import { useState, memo } from 'react';
import { Site } from '../API/http';
import SiteSettingsModal from './SiteSettingsModal';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
// 引入Material UI组件
import { Card, CardActionArea, Typography, IconButton, Box } from '@mui/material';
import { SiteIcon } from './SiteIcon';
import SettingsIcon from '@mui/icons-material/Settings';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

interface SiteCardProps {
  site: Site;
  onUpdate: (updatedSite: Site) => void;
  onDelete: (siteId: number) => void;
  isEditMode?: boolean;
  viewMode?: 'readonly' | 'edit'; // 访问模式
  index?: number;
  iconApi?: string; // 添加iconApi属性
}

// 使用memo包装组件以减少不必要的重渲染
const SiteCard = memo(function SiteCard({
  site,
  onUpdate,
  onDelete,
  isEditMode = false,
  viewMode = 'edit', // 默认为编辑模式
  index = 0,
  iconApi, // 添加iconApi参数
}: SiteCardProps) {
  const [showSettings, setShowSettings] = useState(false);
  const icon = <SiteIcon site={site} iconApi={iconApi} />;

  // 使用dnd-kit的useSortable hook
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `site-${site.id || index}`,
    disabled: !isEditMode,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isEditMode ? transition : undefined,
    zIndex: isDragging ? 9999 : 'auto',
    opacity: isDragging ? 0.8 : 1,
    position: 'relative' as const,
  };

  // 处理设置按钮点击
  const handleSettingsClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止卡片点击事件
    e.preventDefault(); // 防止默认行为
    setShowSettings(true);
  };

  // 处理关闭设置
  const handleCloseSettings = () => {
    setShowSettings(false);
  };

  // 处理卡片点击
  const handleCardClick = () => {
    if (!isEditMode && site.url) {
      window.open(site.url, '_blank');
    }
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        minHeight: { xs: 68, sm: 80 },
        width: '100%',
        px: 1.75,
        py: 1.4,
        ...(isEditMode && { cursor: 'grab', height: '100%' }),
        ...(viewMode === 'edit' && !isEditMode && { '@media (hover: none)': { pr: 5 } }),
      }}
    >
      {icon}
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          component='div'
          title={site.name}
          sx={{
            color: 'text.primary',
            fontWeight: 600,
            fontSize: 15,
            lineHeight: 1.4,
            textWrap: 'balance',
            overflowWrap: 'anywhere',
          }}
        >
          {site.name}
        </Typography>
        <Typography
          component='div'
          color='text.secondary'
          title={site.description}
          sx={{
            mt: 0.45,
            fontSize: 13,
            lineHeight: 1.45,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textWrap: 'balance',
            overflowWrap: 'anywhere',
          }}
        >
          {site.description || '暂无描述'}
        </Typography>
      </Box>
      {isEditMode && <DragIndicatorIcon fontSize='small' color='action' />}
    </Box>
  );

  return (
    <>
      <Card
        elevation={0}
        ref={setNodeRef}
        style={style}
        {...(isEditMode ? { ...attributes, ...listeners } : {})}
        sx={{
          minWidth: 0,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'stretch',
          boxShadow: isDragging ? 5 : '0 2px 4px rgba(15,35,60,0.025)',
          '@media (prefers-reduced-motion: no-preference)': {
            transition: 'border-color 160ms, box-shadow 160ms, translate 160ms',
            '@media (hover: hover)': { '&:hover': { translate: isEditMode ? 'none' : '0 -2px' } },
          },
          '&:hover, &:focus-within': {
            borderColor: 'primary.main',
            boxShadow: '0 5px 15px rgba(32,100,216,0.10)',
            '& .site-settings': { opacity: 1 },
          },
        }}
      >
        {isEditMode ? (
          content
        ) : (
          <CardActionArea onClick={handleCardClick} sx={{ display: 'flex', textAlign: 'left' }}>
            {content}
          </CardActionArea>
        )}
        {!isEditMode && viewMode === 'edit' && (
          <IconButton
            className='site-settings'
            size='small'
            aria-label='网站设置'
            title='网站设置'
            onClick={handleSettingsClick}
            sx={{
              position: 'absolute',
              right: 4,
              top: 4,
              bgcolor: 'background.paper',
              opacity: 0,
              transition: 'opacity 150ms',
              '@media (hover: none)': {
                opacity: 1,
                width: 34,
                height: 34,
                top: '50%',
                transform: 'translateY(-50%)',
              },
              '&:hover': { bgcolor: 'background.paper', color: 'primary.main' },
            }}
          >
            <SettingsIcon sx={{ fontSize: 17 }} />
          </IconButton>
        )}
      </Card>
      {showSettings && (
        <SiteSettingsModal
          site={site}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onClose={handleCloseSettings}
          iconApi={iconApi} // 传递iconApi给SiteSettingsModal
        />
      )}
    </>
  );
});

export default SiteCard;
