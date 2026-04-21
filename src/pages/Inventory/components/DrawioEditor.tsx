import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, CircularProgress, Typography } from '@mui/material';

const DRAWIO_URL = 'https://embed.diagrams.net/?embed=1&spin=1&proto=json&libraries=1';

interface Props {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange?: (xml: string) => void;
  readOnly?: boolean;
  title?: string;
}

export default function DrawioEditor({ open, onClose, value, onChange, readOnly = false, title = 'Draw.io Diyagramı' }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Send load command once iframe signals init
  useEffect(() => {
    if (!open) { setReady(false); setLoaded(false); return; }

    const handler = (e: MessageEvent) => {
      try {
        const msg = JSON.parse(e.data as string) as { event?: string; xml?: string };
        if (msg.event === 'init') {
          // Send the XML to draw.io
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ action: 'load', xml: value || '', autosave: 0 }),
            '*'
          );
          setLoaded(true);
        } else if (msg.event === 'save' && msg.xml && onChange) {
          onChange(msg.xml);
          onClose();
        } else if (msg.event === 'exit') {
          onClose();
        }
      } catch {
        // ignore non-JSON messages
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [open, value, onChange, onClose]);

  const handleIframeLoad = useCallback(() => {
    setReady(true);
  }, []);

  return (
    <Dialog open={open} onClose={onClose} fullScreen>
      <DialogTitle>
        {title}
        {readOnly && (
          <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
            (Salt Okunur)
          </Typography>
        )}
      </DialogTitle>
      <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {!loaded && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, gap: 2 }}>
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary">Draw.io yükleniyor...</Typography>
          </Box>
        )}
        <Box sx={{ flex: 1, display: ready ? 'flex' : 'none', flexDirection: 'column' }}>
          <iframe
            ref={iframeRef}
            src={DRAWIO_URL}
            style={{ flex: 1, border: 'none', width: '100%', height: '100%' }}
            onLoad={handleIframeLoad}
            title="Draw.io Editor"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Kapat</Button>
      </DialogActions>
    </Dialog>
  );
}
