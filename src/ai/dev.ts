import { config } from 'dotenv';
config();

import '@/ai/flows/explain-emotion-analysis.ts';
import '@/ai/flows/analyze-emotions-from-webcam.ts';
import '@/ai/flows/summarize-emotion-trends.ts';
import '@/ai/flows/analyze-emotions-from-photo.ts';
import '@/ai/flows/generate-clinical-summary.ts';
