/**
 * v1.3.0 lesson content (DSST Dec 4 edits), built by scripts/build-v13-content.ts.
 * Static imports, so a missing file fails the build.
 */
import type { V13Lesson } from './v13Types';
import v1 from '../../../content/u3/v13/6.3.1.json';
import v2 from '../../../content/u3/v13/6.3.2.json';
import v3 from '../../../content/u3/v13/6.3.3.json';
import v4 from '../../../content/u3/v13/6.3.4.json';
import v5 from '../../../content/u3/v13/6.3.5.json';
import v6 from '../../../content/u3/v13/6.3.6.json';
import v7 from '../../../content/u3/v13/6.3.7.json';
import v8 from '../../../content/u3/v13/6.3.8.json';
import v9 from '../../../content/u3/v13/6.3.9.json';
import v10 from '../../../content/u3/v13/6.3.10.json';
import v11 from '../../../content/u3/v13/6.3.11.json';
import v12 from '../../../content/u3/v13/6.3.12.json';
import v13 from '../../../content/u3/v13/6.3.13.json';
import v14 from '../../../content/u3/v13/6.3.14.json';
import v15 from '../../../content/u3/v13/6.3.15.json';
import v16 from '../../../content/u3/v13/6.3.16.json';
import v17 from '../../../content/u3/v13/6.3.17.json';
import v6_5_1 from '../../../content/g6u5/v13/6.5.1.json';
import v6_5_3 from '../../../content/g6u5/v13/6.5.3.json';
import v6_5_4 from '../../../content/g6u5/v13/6.5.4.json';
import v6_5_6 from '../../../content/g6u5/v13/6.5.6.json';
import v6_5_7 from '../../../content/g6u5/v13/6.5.7.json';
import v6_5_2 from '../../../content/g6u5/v13/6.5.2.json';
import v6_5_5 from '../../../content/g6u5/v13/6.5.5.json';
import v6_5_10 from '../../../content/g6u5/v13/6.5.10.json';
import v6_5_11 from '../../../content/g6u5/v13/6.5.11.json';
import v6_5_8 from '../../../content/g6u5/v13/6.5.8.json';
import v6_5_9 from '../../../content/g6u5/v13/6.5.9.json';
import v6_5_14 from '../../../content/g6u5/v13/6.5.14.json';
import v6_5_12 from '../../../content/g6u5/v13/6.5.12.json';
import v6_5_13 from '../../../content/g6u5/v13/6.5.13.json';
import v6_5_15 from '../../../content/g6u5/v13/6.5.15.json';
import v6_6_7 from '../../../content/g6u6/v13/6.6.7.json';
import v6_6_1 from '../../../content/g6u6/v13/6.6.1.json';
import v6_6_2 from '../../../content/g6u6/v13/6.6.2.json';
import v6_6_3 from '../../../content/g6u6/v13/6.6.3.json';
import v6_6_4 from '../../../content/g6u6/v13/6.6.4.json';
import v6_6_5 from '../../../content/g6u6/v13/6.6.5.json';
import v6_6_6 from '../../../content/g6u6/v13/6.6.6.json';
import v6_6_8 from '../../../content/g6u6/v13/6.6.8.json';
import v6_6_9 from '../../../content/g6u6/v13/6.6.9.json';
import v6_6_10 from '../../../content/g6u6/v13/6.6.10.json';
import v6_6_12 from '../../../content/g6u6/v13/6.6.12.json';
import v6_6_17 from '../../../content/g6u6/v13/6.6.17.json';
import v6_6_11 from '../../../content/g6u6/v13/6.6.11.json';
import v6_6_14 from '../../../content/g6u6/v13/6.6.14.json';
import v6_6_19 from '../../../content/g6u6/v13/6.6.19.json';
import v6_6_15 from '../../../content/g6u6/v13/6.6.15.json';
import v6_6_13 from '../../../content/g6u6/v13/6.6.13.json';
import v6_6_16 from '../../../content/g6u6/v13/6.6.16.json';
import v6_6_18 from '../../../content/g6u6/v13/6.6.18.json';
import v6_7_1 from '../../../content/g6u7/v13/6.7.1.json';
import v6_7_2 from '../../../content/g6u7/v13/6.7.2.json';
import v6_7_3 from '../../../content/g6u7/v13/6.7.3.json';
import v6_7_5 from '../../../content/g6u7/v13/6.7.5.json';
import v6_7_6 from '../../../content/g6u7/v13/6.7.6.json';
import v6_7_4 from '../../../content/g6u7/v13/6.7.4.json';
import v6_7_7 from '../../../content/g6u7/v13/6.7.7.json';
import v6_7_8 from '../../../content/g6u7/v13/6.7.8.json';
import v6_7_9 from '../../../content/g6u7/v13/6.7.9.json';
import v6_8_1 from '../../../content/g6u8/v13/6.8.1.json';
import v6_7_10 from '../../../content/g6u7/v13/6.7.10.json';
import v6_7_12 from '../../../content/g6u7/v13/6.7.12.json';
import v6_7_11 from '../../../content/g6u7/v13/6.7.11.json';
import v6_7_15 from '../../../content/g6u7/v13/6.7.15.json';
import v6_7_13 from '../../../content/g6u7/v13/6.7.13.json';
import v6_7_14 from '../../../content/g6u7/v13/6.7.14.json';
import v6_7_16 from '../../../content/g6u7/v13/6.7.16.json';
import v6_7_19 from '../../../content/g6u7/v13/6.7.19.json';
import v6_7_18 from '../../../content/g6u7/v13/6.7.18.json';
import v6_7_17 from '../../../content/g6u7/v13/6.7.17.json';
import v6_8_2 from '../../../content/g6u8/v13/6.8.2.json';
import v6_8_3 from '../../../content/g6u8/v13/6.8.3.json';
import v6_8_4 from '../../../content/g6u8/v13/6.8.4.json';
import v6_8_5 from '../../../content/g6u8/v13/6.8.5.json';
import v6_8_6 from '../../../content/g6u8/v13/6.8.6.json';
import v6_8_7 from '../../../content/g6u8/v13/6.8.7.json';
import v6_8_8 from '../../../content/g6u8/v13/6.8.8.json';
import v6_8_9 from '../../../content/g6u8/v13/6.8.9.json';
import v6_8_10 from '../../../content/g6u8/v13/6.8.10.json';
import v6_8_11 from '../../../content/g6u8/v13/6.8.11.json';
import v7_6_1 from '../../../content/g7u6/v13/7.6.1.json';
import v6_8_12 from '../../../content/g6u8/v13/6.8.12.json';
import v6_8_13 from '../../../content/g6u8/v13/6.8.13.json';
import v6_8_14 from '../../../content/g6u8/v13/6.8.14.json';
import v6_8_15 from '../../../content/g6u8/v13/6.8.15.json';
import v6_8_17 from '../../../content/g6u8/v13/6.8.17.json';
import v6_8_16 from '../../../content/g6u8/v13/6.8.16.json';
import v6_8_18 from '../../../content/g6u8/v13/6.8.18.json';
import v7_6_3 from '../../../content/g7u6/v13/7.6.3.json';
import v7_6_4 from '../../../content/g7u6/v13/7.6.4.json';
import v7_6_5 from '../../../content/g7u6/v13/7.6.5.json';
import v7_6_2 from '../../../content/g7u6/v13/7.6.2.json';
import v7_8_1 from '../../../content/g7u8/v13/7.8.1.json';
import v7_6_6 from '../../../content/g7u6/v13/7.6.6.json';
import v7_6_8 from '../../../content/g7u6/v13/7.6.8.json';
import v7_6_7 from '../../../content/g7u6/v13/7.6.7.json';
import v7_7_1 from '../../../content/g7u7/v13/7.7.1.json';
import v7_6_10 from '../../../content/g7u6/v13/7.6.10.json';
import v7_6_9 from '../../../content/g7u6/v13/7.6.9.json';
import v7_8_3 from '../../../content/g7u8/v13/7.8.3.json';
import v7_6_12 from '../../../content/g7u6/v13/7.6.12.json';
import v7_6_11 from '../../../content/g7u6/v13/7.6.11.json';
import v7_8_4 from '../../../content/g7u8/v13/7.8.4.json';
import v7_8_2 from '../../../content/g7u8/v13/7.8.2.json';
import v7_7_3 from '../../../content/g7u7/v13/7.7.3.json';
import v7_6_13 from '../../../content/g7u6/v13/7.6.13.json';
import v7_6_14 from '../../../content/g7u6/v13/7.6.14.json';
import v7_7_2 from '../../../content/g7u7/v13/7.7.2.json';
import v7_7_4 from '../../../content/g7u7/v13/7.7.4.json';
import v7_6_15 from '../../../content/g7u6/v13/7.6.15.json';
import v7_8_5 from '../../../content/g7u8/v13/7.8.5.json';
import v7_6_16 from '../../../content/g7u6/v13/7.6.16.json';
import v7_8_6 from '../../../content/g7u8/v13/7.8.6.json';
import v7_6_18 from '../../../content/g7u6/v13/7.6.18.json';
import v7_6_17 from '../../../content/g7u6/v13/7.6.17.json';
import v7_6_19 from '../../../content/g7u6/v13/7.6.19.json';
import v7_7_6 from '../../../content/g7u7/v13/7.7.6.json';
import v7_7_5 from '../../../content/g7u7/v13/7.7.5.json';
import v7_8_7 from '../../../content/g7u8/v13/7.8.7.json';
import v7_6_20 from '../../../content/g7u6/v13/7.6.20.json';
import v7_6_22 from '../../../content/g7u6/v13/7.6.22.json';
import v7_6_23 from '../../../content/g7u6/v13/7.6.23.json';
import v7_6_21 from '../../../content/g7u6/v13/7.6.21.json';
import v7_7_9 from '../../../content/g7u7/v13/7.7.9.json';
import v7_7_8 from '../../../content/g7u7/v13/7.7.8.json';
import v7_8_10 from '../../../content/g7u8/v13/7.8.10.json';
import v7_8_8 from '../../../content/g7u8/v13/7.8.8.json';
import v7_7_7 from '../../../content/g7u7/v13/7.7.7.json';
import v7_8_9 from '../../../content/g7u8/v13/7.8.9.json';
import v7_7_10 from '../../../content/g7u7/v13/7.7.10.json';
import v7_8_11 from '../../../content/g7u8/v13/7.8.11.json';
import v7_7_11 from '../../../content/g7u7/v13/7.7.11.json';
import v7_8_12 from '../../../content/g7u8/v13/7.8.12.json';
import v7_8_14 from '../../../content/g7u8/v13/7.8.14.json';
import v7_7_13 from '../../../content/g7u7/v13/7.7.13.json';
import v7_7_12 from '../../../content/g7u7/v13/7.7.12.json';
import v7_8_13 from '../../../content/g7u8/v13/7.8.13.json';
import v7_7_14 from '../../../content/g7u7/v13/7.7.14.json';
import v7_8_15 from '../../../content/g7u8/v13/7.8.15.json';
import v7_7_15 from '../../../content/g7u7/v13/7.7.15.json';
import v7_7_16 from '../../../content/g7u7/v13/7.7.16.json';
import v7_8_16 from '../../../content/g7u8/v13/7.8.16.json';
import v7_8_17 from '../../../content/g7u8/v13/7.8.17.json';
import v7_7_17 from '../../../content/g7u7/v13/7.7.17.json';
import v7_8_18 from '../../../content/g7u8/v13/7.8.18.json';
import v7_8_20 from '../../../content/g7u8/v13/7.8.20.json';
import v7_8_19 from '../../../content/g7u8/v13/7.8.19.json';

const V13: Record<string, V13Lesson> = {
  '6.3.1': v1 as unknown as V13Lesson,
  '6.3.2': v2 as unknown as V13Lesson,
  '6.3.3': v3 as unknown as V13Lesson,
  '6.3.4': v4 as unknown as V13Lesson,
  '6.3.5': v5 as unknown as V13Lesson,
  '6.3.6': v6 as unknown as V13Lesson,
  '6.3.7': v7 as unknown as V13Lesson,
  '6.3.8': v8 as unknown as V13Lesson,
  '6.3.9': v9 as unknown as V13Lesson,
  '6.3.10': v10 as unknown as V13Lesson,
  '6.3.11': v11 as unknown as V13Lesson,
  '6.3.12': v12 as unknown as V13Lesson,
  '6.3.13': v13 as unknown as V13Lesson,
  '6.3.14': v14 as unknown as V13Lesson,
  '6.3.15': v15 as unknown as V13Lesson,
  '6.3.16': v16 as unknown as V13Lesson,
  '6.3.17': v17 as unknown as V13Lesson,
  '6.5.1': v6_5_1 as unknown as V13Lesson,
  '6.5.3': v6_5_3 as unknown as V13Lesson,
  '6.5.4': v6_5_4 as unknown as V13Lesson,
  '6.5.6': v6_5_6 as unknown as V13Lesson,
  '6.5.7': v6_5_7 as unknown as V13Lesson,
  '6.5.2': v6_5_2 as unknown as V13Lesson,
  '6.5.5': v6_5_5 as unknown as V13Lesson,
  '6.5.10': v6_5_10 as unknown as V13Lesson,
  '6.5.11': v6_5_11 as unknown as V13Lesson,
  '6.5.8': v6_5_8 as unknown as V13Lesson,
  '6.5.9': v6_5_9 as unknown as V13Lesson,
  '6.5.14': v6_5_14 as unknown as V13Lesson,
  '6.5.12': v6_5_12 as unknown as V13Lesson,
  '6.5.13': v6_5_13 as unknown as V13Lesson,
  '6.5.15': v6_5_15 as unknown as V13Lesson,
  '6.6.7': v6_6_7 as unknown as V13Lesson,
  '6.6.1': v6_6_1 as unknown as V13Lesson,
  '6.6.2': v6_6_2 as unknown as V13Lesson,
  '6.6.3': v6_6_3 as unknown as V13Lesson,
  '6.6.4': v6_6_4 as unknown as V13Lesson,
  '6.6.5': v6_6_5 as unknown as V13Lesson,
  '6.6.6': v6_6_6 as unknown as V13Lesson,
  '6.6.8': v6_6_8 as unknown as V13Lesson,
  '6.6.9': v6_6_9 as unknown as V13Lesson,
  '6.6.10': v6_6_10 as unknown as V13Lesson,
  '6.6.12': v6_6_12 as unknown as V13Lesson,
  '6.6.17': v6_6_17 as unknown as V13Lesson,
  '6.6.11': v6_6_11 as unknown as V13Lesson,
  '6.6.14': v6_6_14 as unknown as V13Lesson,
  '6.6.19': v6_6_19 as unknown as V13Lesson,
  '6.6.15': v6_6_15 as unknown as V13Lesson,
  '6.6.13': v6_6_13 as unknown as V13Lesson,
  '6.6.16': v6_6_16 as unknown as V13Lesson,
  '6.6.18': v6_6_18 as unknown as V13Lesson,
  '6.7.1': v6_7_1 as unknown as V13Lesson,
  '6.7.2': v6_7_2 as unknown as V13Lesson,
  '6.7.3': v6_7_3 as unknown as V13Lesson,
  '6.7.5': v6_7_5 as unknown as V13Lesson,
  '6.7.6': v6_7_6 as unknown as V13Lesson,
  '6.7.4': v6_7_4 as unknown as V13Lesson,
  '6.7.7': v6_7_7 as unknown as V13Lesson,
  '6.7.8': v6_7_8 as unknown as V13Lesson,
  '6.7.9': v6_7_9 as unknown as V13Lesson,
  '6.8.1': v6_8_1 as unknown as V13Lesson,
  '6.7.10': v6_7_10 as unknown as V13Lesson,
  '6.7.12': v6_7_12 as unknown as V13Lesson,
  '6.7.11': v6_7_11 as unknown as V13Lesson,
  '6.7.15': v6_7_15 as unknown as V13Lesson,
  '6.7.13': v6_7_13 as unknown as V13Lesson,
  '6.7.14': v6_7_14 as unknown as V13Lesson,
  '6.7.16': v6_7_16 as unknown as V13Lesson,
  '6.7.19': v6_7_19 as unknown as V13Lesson,
  '6.7.18': v6_7_18 as unknown as V13Lesson,
  '6.7.17': v6_7_17 as unknown as V13Lesson,
  '6.8.2': v6_8_2 as unknown as V13Lesson,
  '6.8.3': v6_8_3 as unknown as V13Lesson,
  '6.8.4': v6_8_4 as unknown as V13Lesson,
  '6.8.5': v6_8_5 as unknown as V13Lesson,
  '6.8.6': v6_8_6 as unknown as V13Lesson,
  '6.8.7': v6_8_7 as unknown as V13Lesson,
  '6.8.8': v6_8_8 as unknown as V13Lesson,
  '6.8.9': v6_8_9 as unknown as V13Lesson,
  '6.8.10': v6_8_10 as unknown as V13Lesson,
  '6.8.11': v6_8_11 as unknown as V13Lesson,
  '7.6.1': v7_6_1 as unknown as V13Lesson,
  '6.8.12': v6_8_12 as unknown as V13Lesson,
  '6.8.13': v6_8_13 as unknown as V13Lesson,
  '6.8.14': v6_8_14 as unknown as V13Lesson,
  '6.8.15': v6_8_15 as unknown as V13Lesson,
  '6.8.17': v6_8_17 as unknown as V13Lesson,
  '6.8.16': v6_8_16 as unknown as V13Lesson,
  '6.8.18': v6_8_18 as unknown as V13Lesson,
  '7.6.3': v7_6_3 as unknown as V13Lesson,
  '7.6.4': v7_6_4 as unknown as V13Lesson,
  '7.6.5': v7_6_5 as unknown as V13Lesson,
  '7.6.2': v7_6_2 as unknown as V13Lesson,
  '7.8.1': v7_8_1 as unknown as V13Lesson,
  '7.6.6': v7_6_6 as unknown as V13Lesson,
  '7.6.8': v7_6_8 as unknown as V13Lesson,
  '7.6.7': v7_6_7 as unknown as V13Lesson,
  '7.7.1': v7_7_1 as unknown as V13Lesson,
  '7.6.10': v7_6_10 as unknown as V13Lesson,
  '7.6.9': v7_6_9 as unknown as V13Lesson,
  '7.8.3': v7_8_3 as unknown as V13Lesson,
  '7.6.12': v7_6_12 as unknown as V13Lesson,
  '7.6.11': v7_6_11 as unknown as V13Lesson,
  '7.8.4': v7_8_4 as unknown as V13Lesson,
  '7.8.2': v7_8_2 as unknown as V13Lesson,
  '7.7.3': v7_7_3 as unknown as V13Lesson,
  '7.6.13': v7_6_13 as unknown as V13Lesson,
  '7.6.14': v7_6_14 as unknown as V13Lesson,
  '7.7.2': v7_7_2 as unknown as V13Lesson,
  '7.7.4': v7_7_4 as unknown as V13Lesson,
  '7.6.15': v7_6_15 as unknown as V13Lesson,
  '7.8.5': v7_8_5 as unknown as V13Lesson,
  '7.6.16': v7_6_16 as unknown as V13Lesson,
  '7.8.6': v7_8_6 as unknown as V13Lesson,
  '7.6.18': v7_6_18 as unknown as V13Lesson,
  '7.6.17': v7_6_17 as unknown as V13Lesson,
  '7.6.19': v7_6_19 as unknown as V13Lesson,
  '7.7.6': v7_7_6 as unknown as V13Lesson,
  '7.7.5': v7_7_5 as unknown as V13Lesson,
  '7.8.7': v7_8_7 as unknown as V13Lesson,
  '7.6.20': v7_6_20 as unknown as V13Lesson,
  '7.6.22': v7_6_22 as unknown as V13Lesson,
  '7.6.23': v7_6_23 as unknown as V13Lesson,
  '7.6.21': v7_6_21 as unknown as V13Lesson,
  '7.7.9': v7_7_9 as unknown as V13Lesson,
  '7.7.8': v7_7_8 as unknown as V13Lesson,
  '7.8.10': v7_8_10 as unknown as V13Lesson,
  '7.8.8': v7_8_8 as unknown as V13Lesson,
  '7.7.7': v7_7_7 as unknown as V13Lesson,
  '7.8.9': v7_8_9 as unknown as V13Lesson,
  '7.7.10': v7_7_10 as unknown as V13Lesson,
  '7.8.11': v7_8_11 as unknown as V13Lesson,
  '7.7.11': v7_7_11 as unknown as V13Lesson,
  '7.8.12': v7_8_12 as unknown as V13Lesson,
  '7.8.14': v7_8_14 as unknown as V13Lesson,
  '7.7.13': v7_7_13 as unknown as V13Lesson,
  '7.7.12': v7_7_12 as unknown as V13Lesson,
  '7.8.13': v7_8_13 as unknown as V13Lesson,
  '7.7.14': v7_7_14 as unknown as V13Lesson,
  '7.8.15': v7_8_15 as unknown as V13Lesson,
  '7.7.15': v7_7_15 as unknown as V13Lesson,
  '7.7.16': v7_7_16 as unknown as V13Lesson,
  '7.8.16': v7_8_16 as unknown as V13Lesson,
  '7.8.17': v7_8_17 as unknown as V13Lesson,
  '7.7.17': v7_7_17 as unknown as V13Lesson,
  '7.8.18': v7_8_18 as unknown as V13Lesson,
  '7.8.20': v7_8_20 as unknown as V13Lesson,
  '7.8.19': v7_8_19 as unknown as V13Lesson,
};

export const getV13 = (code: string): V13Lesson | null => V13[code] ?? null;
