import { useState } from 'react';
import { Box, Fade, Skeleton } from '@mui/material';
import type { Site } from '../API/http';
import { isSecureIconUrl, isSecureUrl } from '../utils/url';

const google = 'https://www.google.com/s2/favicons?domain={domain}&sz=64';
const extractor = 'https://www.faviconextractor.com/favicon/{domain}?larger=true';

type Props = { site: Pick<Site, 'name' | 'url' | 'icon'>; iconApi?: string };

function sourcesFor({ site, iconApi }: Props): string[] {
  const saved = site.icon?.trim();
  const custom = saved && !saved.startsWith('//') && isSecureIconUrl(saved) ? [saved] : [];
  let url: URL;
  try {
    url = new URL(site.url);
  } catch {
    return custom;
  }
  if (url.protocol !== 'https:' || !isSecureUrl(url.origin)) return custom;

  const api = (iconApi || extractor).replace('{domain}', url.hostname);
  // 旧卡片把自动生成的接口地址存进了 icon 字段。
  const automatic = [google, extractor, iconApi].some(
    (template) =>
      template?.includes('{domain}') && template.replace('{domain}', url.hostname) === saved
  );
  const sources = automatic ? [] : custom;
  // 部分自建服务的首页通过 link rel=icon 指向非标准路径。
  const service = url.hostname.split('.')[0];
  if (service === 'navidrome') sources.push(url.origin + '/app/favicon-32x32.png');
  if (service === 'dtk') sources.push(url.origin + '/favicon.svg');
  if (service === 'redink') sources.push(url.origin + '/logo.png');
  sources.push(url.origin + '/favicon.ico');
  if (api.startsWith('https://') && isSecureUrl(api)) sources.push(api);
  return [...new Set(sources)];
}

export function SiteIcon(props: Props) {
  const sources = sourcesFor(props);
  return <IconAttempts key={JSON.stringify(sources)} sources={sources} name={props.site.name} />;
}

function IconAttempts({ sources, name }: { sources: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const src = sources[index];
  const advance = () => {
    setImageLoaded(false);
    setIndex(index + 1);
  };
  return src ? (
    <Box position='relative' mr={1.5} width={32} height={32} flexShrink={0}>
      <Skeleton
        variant='rounded'
        width={32}
        height={32}
        sx={{
          display: !imageLoaded ? 'block' : 'none',
          position: 'absolute',
        }}
      />
      <Fade in={imageLoaded} timeout={500}>
        <Box
          component='img'
          key={src}
          src={src}
          referrerPolicy='no-referrer'
          alt={name}
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1,
            objectFit: 'cover',
          }}
          onError={advance}
          onLoad={({ currentTarget }) => {
            // Google 对缺失的 64px 图标也可能返回可解码的 16px 地球。
            if (
              src.startsWith('https://www.google.com/s2/favicons?') &&
              src.includes('&sz=64') &&
              currentTarget.naturalWidth === 16 &&
              currentTarget.naturalHeight === 16
            ) {
              advance();
            } else {
              setImageLoaded(true);
            }
          }}
        />
      </Fade>
    </Box>
  ) : (
    <Box
      sx={{
        width: 32,
        height: 32,
        mr: 1.5,
        borderRadius: 1,
        bgcolor: 'primary.light',
        color: 'primary.main',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 1,
        borderColor: 'primary.main',
        opacity: 0.8,
      }}
    >
      {name.charAt(0).toUpperCase()}
    </Box>
  );
}
