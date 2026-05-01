import React, { useEffect, useState } from 'react';

import {
  Accordion, AccordionDetails, AccordionSummary,
  AppBar, Button, Card, CardContent, Container, GlobalStyles, Grid,
  Slider, TextField, Toolbar, Typography,
} from '@mui/material';
import { Box, Stack } from '@mui/system';
import { AirlineSeatReclineExtra, ExpandMore, Man } from '@mui/icons-material';

const DEFAULT_FONT_SCALE = 1.0;
const DEFAULT_LINE_HEIGHT = 1.0;
const DEFAULT_OFFSET_X = 0;
const DEFAULT_OFFSET_Y = 0;
const DEFAULT_HAZE = 3;

const mulberry32 = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const cropCanvas = (
  text: string,
  angle: number,
  fontScale: number,
  lineHeightFactor: number,
  offsetX: number,
  offsetY: number,
  haze: number,
): HTMLCanvasElement => {
  const target = document.createElement("canvas");
  const ctx = target.getContext("2d")!;
  const radius = 50;
  const cx = target.width / 2;
  const cy = target.height / 2;
  const textCx = cx + offsetX;
  const textCy = cy + offsetY;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
  ctx.strokeStyle = "red";
  ctx.lineWidth = 2;
  ctx.stroke();

  const lines = text.length === 0 ? [''] : text.split('\n');

  const baseSize = 100;
  ctx.font = `${baseSize}px serif`;
  const maxLineWidth = Math.max(0, ...lines.map(l => ctx.measureText(l).width));
  const blockHeight = lines.length * baseSize * lineHeightFactor;
  const diameter = radius * 2;
  const denom = Math.max(maxLineWidth, blockHeight);
  const fontSize = denom > 0 ? (diameter * fontScale * baseSize) / denom : baseSize;
  const lineStep = fontSize * lineHeightFactor;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
  ctx.clip();

  ctx.translate(textCx, textCy);
  ctx.rotate(angle * Math.PI / 180);
  ctx.translate(-textCx, -textCy);

  ctx.font = `${fontSize}px serif`;
  ctx.fillStyle = 'red';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const firstLineY = textCy - (lines.length - 1) * lineStep / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, textCx, firstLineY + i * lineStep);
  });

  ctx.restore();

  const hazeLevel = Math.max(0, Math.min(5, Math.round(haze)));
  if (hazeLevel > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 1.5, 0, Math.PI * 2, true);
    ctx.clip();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'black';

    const rand = mulberry32(hazeLevel * 9973 + 1);
    const dotCount = hazeLevel * 140;
    const maxDotR = 0.4 + hazeLevel * 0.35;
    for (let i = 0; i < dotCount; i++) {
      const r = Math.sqrt(rand()) * (radius + 1);
      const theta = rand() * Math.PI * 2;
      const dx = cx + r * Math.cos(theta);
      const dy = cy + r * Math.sin(theta);
      const dotR = rand() * maxDotR + 0.15;
      ctx.beginPath();
      ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return target;
};

type DebugRowProps = {
  label: string;
  value: number;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
};

const DebugRow: React.FC<DebugRowProps> = ({ label, value, defaultValue, min, max, step, onChange }) => {
  const [text, setText] = useState(String(value));
  useEffect(() => { setText(String(value)); }, [value]);
  return (
    <Box sx={{ mb: 2 }}>
      <Typography>{label} (初期値 {defaultValue})</Typography>
      <Stack direction="row" spacing={2} alignItems="center">
        <Slider
          value={value}
          valueLabelDisplay="auto"
          min={min}
          max={max}
          step={step}
          marks={[{ value: defaultValue, label: '初期値' }]}
          onChange={(_e: Event, v: number | Array<number>) => {
            if (typeof v === 'number') onChange(v);
          }}
        />
        <TextField
          type="number"
          size="small"
          value={text}
          inputProps={{ min, max, step }}
          onChange={(e) => {
            setText(e.target.value);
            const v = parseFloat(e.target.value);
            if (!Number.isNaN(v)) onChange(v);
          }}
          sx={{ width: 110, flexShrink: 0 }}
        />
      </Stack>
    </Box>
  );
};

function App() {
  const [name, setName] = useState("山田");
  const [angle, setAngle] = useState(0);
  const [fontScale, setFontScale] = useState(DEFAULT_FONT_SCALE);
  const [lineHeight, setLineHeight] = useState(DEFAULT_LINE_HEIGHT);
  const [offsetX, setOffsetX] = useState(DEFAULT_OFFSET_X);
  const [offsetY, setOffsetY] = useState(DEFAULT_OFFSET_Y);
  const [haze, setHaze] = useState(DEFAULT_HAZE);
  return (
    <React.Fragment>
      <GlobalStyles styles={{ ul: { margin: 0, padding: 0, listStyle: 'none' } }} />
      <AppBar
        position="static"
        color="default"
        elevation={0}
        sx={{ borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
      >
        <Toolbar sx={{ flexWrap: 'wrap' }}>
          <Typography variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
            Hanko Generator
          </Typography>
        </Toolbar>
      </AppBar>
      <Container disableGutters maxWidth="sm" component="main" sx={{ pt: 8, pb: 6 }}>
        <Typography
          component="h1"
          variant="h4"
          align="center"
          color="text.primary"
          gutterBottom
        >
          はんこ風絵文字ジェネレータ
        </Typography>
        <Typography variant="h5" align="center" color="text.secondary" component="p">
          Japanese Traditional CampanyのDXのため、古き良きはんこ文化を残すため、我らは立ち上がる。
        </Typography>
      </Container>
      <Container maxWidth="md" component="main">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Box sx={{ mb: 2 }}>
                  <Typography>角度</Typography>
                  <Stack spacing={2} direction="row" sx={{ mb: 1 }} alignItems="center">
                    <AirlineSeatReclineExtra />
                    <Slider
                      defaultValue={0}
                      aria-label="Default"
                      valueLabelDisplay="auto"
                      min={0}
                      max={90}
                      onChange={(_event: Event, value: number | Array<number>) => {
                        if (typeof value === "number") setAngle(-value);
                      }}
                    />
                    <Man />
                  </Stack>

                  <Typography>名前</Typography>
                  <TextField
                    defaultValue={"山田"}
                    multiline
                    maxRows={8}
                    minRows={4}
                    onChange={(event: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => setName(event.target.value)}
                  />
                </Box>

                <Accordion defaultExpanded={false} disableGutters>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography>詳細設定</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <DebugRow
                      label="フォントサイズ倍率"
                      value={fontScale}
                      defaultValue={DEFAULT_FONT_SCALE}
                      min={0.4}
                      max={1.2}
                      step={0.01}
                      onChange={setFontScale}
                    />
                    <DebugRow
                      label="行間"
                      value={lineHeight}
                      defaultValue={DEFAULT_LINE_HEIGHT}
                      min={0.6}
                      max={1.4}
                      step={0.01}
                      onChange={setLineHeight}
                    />
                    <DebugRow
                      label="中心 X (px)"
                      value={offsetX}
                      defaultValue={DEFAULT_OFFSET_X}
                      min={-50}
                      max={50}
                      step={1}
                      onChange={setOffsetX}
                    />
                    <DebugRow
                      label="中心 Y (px)"
                      value={offsetY}
                      defaultValue={DEFAULT_OFFSET_Y}
                      min={-50}
                      max={50}
                      step={1}
                      onChange={setOffsetY}
                    />
                    <DebugRow
                      label="かすみ度 (0=なし, 5=最大)"
                      value={haze}
                      defaultValue={DEFAULT_HAZE}
                      min={0}
                      max={5}
                      step={1}
                      onChange={setHaze}
                    />
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', mb: 2 }}>
                  <img
                    src={cropCanvas(name, angle, fontScale, lineHeight, offsetX, offsetY, haze).toDataURL()}
                    alt="hanko preview"
                  />
                </Box>
                <Button
                  variant="contained"
                  href={cropCanvas(name, angle, fontScale, lineHeight, offsetX, offsetY, haze).toDataURL()}
                  download
                >画像を保存</Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </React.Fragment>
  );
}

export default App;
