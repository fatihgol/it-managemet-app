import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dialog, DialogTitle, DialogActions, Button, Box, CircularProgress } from '@mui/material';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyData = any;

function parseContent(value: string): AnyData | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as AnyData;
  } catch {
    return null;
  }
}

interface Props {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange?: (json: string) => void;
  readOnly?: boolean;
  title?: string;
}

export default function ExcalidrawEditor({ open, onClose, value, onChange, readOnly = false, title = 'Diyagram Editörü' }: Props) {
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const [ready, setReady] = useState(false);

  // Reset ready+api when dialog closes so next open gets a fresh load
  useEffect(() => {
    if (!open) {
      setReady(false);
      setApi(null);
    }
  }, [open]);

  // Parse saved content and pass as initialData so Excalidraw loads it at mount time.
  // Dialog unmounts children on close, so this runs fresh each time the dialog opens.
  const initialData = useMemo(() => {
    const data = parseContent(value);
    if (data?.elements) {
      return { elements: data.elements, appState: data.appState ?? {} };
    }
    return undefined;
  }, [value]);

  const handleApiReady = useCallback((a: ExcalidrawImperativeAPI) => {
    setApi(a);
    // Brief delay to let Excalidraw finish canvas layout before showing
    setTimeout(() => setReady(true), 150);
  }, []);

  const handleSave = useCallback(() => {
    if (!api || !onChange) return;
    const elements = api.getSceneElements();
    const appState = api.getAppState() as AnyData;
    const json = JSON.stringify({
      elements,
      appState: { viewBackgroundColor: appState.viewBackgroundColor },
    });
    onChange(json);
    onClose();
  }, [api, onChange, onClose]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      PaperProps={{ sx: { display: 'flex', flexDirection: 'column' } }}
    >
      <DialogTitle sx={{ flex: 'none', py: 1.5 }}>{title}</DialogTitle>

      <Box sx={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0 }}>
        {!ready && (
          <Box sx={{
            position: 'absolute', inset: 0, zIndex: 10,
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            bgcolor: 'background.paper',
          }}>
            <CircularProgress />
          </Box>
        )}
        <Excalidraw
          excalidrawAPI={handleApiReady}
          initialData={initialData}
          viewModeEnabled={readOnly}
          theme="light"
          UIOptions={{
            canvasActions: {
              saveToActiveFile: false,
              loadScene: !readOnly,
              export: { saveFileToDisk: true },
              toggleTheme: true,
            },
          }}
        />
      </Box>

      <DialogActions sx={{ flex: 'none' }}>
        <Button onClick={onClose}>{readOnly ? 'Kapat' : 'İptal'}</Button>
        {!readOnly && (
          <Button variant="contained" onClick={handleSave}>Kaydet</Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
