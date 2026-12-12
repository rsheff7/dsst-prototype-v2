/**
 * The planning view's lesson files (content/u3/plan/<code>.json), alongside each
 * lesson's IM and Premo layers. Static imports, so a missing file fails the build.
 */
import type { PlanLesson } from './planTypes';
import plan1 from '../../../content/u3/plan/6.3.1.json';
import plan2 from '../../../content/u3/plan/6.3.2.json';
import plan3 from '../../../content/u3/plan/6.3.3.json';
import plan4 from '../../../content/u3/plan/6.3.4.json';
import plan5 from '../../../content/u3/plan/6.3.5.json';
import plan6 from '../../../content/u3/plan/6.3.6.json';
import plan7 from '../../../content/u3/plan/6.3.7.json';
import plan8 from '../../../content/u3/plan/6.3.8.json';
import plan9 from '../../../content/u3/plan/6.3.9.json';
import plan10 from '../../../content/u3/plan/6.3.10.json';
import plan11 from '../../../content/u3/plan/6.3.11.json';
import plan12 from '../../../content/u3/plan/6.3.12.json';
import plan13 from '../../../content/u3/plan/6.3.13.json';
import plan14 from '../../../content/u3/plan/6.3.14.json';
import plan15 from '../../../content/u3/plan/6.3.15.json';
import plan16 from '../../../content/u3/plan/6.3.16.json';
import plan17 from '../../../content/u3/plan/6.3.17.json';
import plan6_5_1 from '../../../content/g6u5/plan/6.5.1.json';
import plan6_5_3 from '../../../content/g6u5/plan/6.5.3.json';
import plan6_5_4 from '../../../content/g6u5/plan/6.5.4.json';
import plan6_5_6 from '../../../content/g6u5/plan/6.5.6.json';
import plan6_5_7 from '../../../content/g6u5/plan/6.5.7.json';
import plan6_5_2 from '../../../content/g6u5/plan/6.5.2.json';
import plan6_5_5 from '../../../content/g6u5/plan/6.5.5.json';
import plan6_5_10 from '../../../content/g6u5/plan/6.5.10.json';
import plan6_5_11 from '../../../content/g6u5/plan/6.5.11.json';
import plan6_5_8 from '../../../content/g6u5/plan/6.5.8.json';
import plan6_5_9 from '../../../content/g6u5/plan/6.5.9.json';
import plan6_5_14 from '../../../content/g6u5/plan/6.5.14.json';
import plan6_5_12 from '../../../content/g6u5/plan/6.5.12.json';
import plan6_5_13 from '../../../content/g6u5/plan/6.5.13.json';
import plan6_5_15 from '../../../content/g6u5/plan/6.5.15.json';
import plan6_6_7 from '../../../content/g6u6/plan/6.6.7.json';
import plan6_6_1 from '../../../content/g6u6/plan/6.6.1.json';
import plan6_6_2 from '../../../content/g6u6/plan/6.6.2.json';
import plan6_6_3 from '../../../content/g6u6/plan/6.6.3.json';
import plan6_6_4 from '../../../content/g6u6/plan/6.6.4.json';
import plan6_6_5 from '../../../content/g6u6/plan/6.6.5.json';
import plan6_6_6 from '../../../content/g6u6/plan/6.6.6.json';
import plan6_6_8 from '../../../content/g6u6/plan/6.6.8.json';
import plan6_6_9 from '../../../content/g6u6/plan/6.6.9.json';
import plan6_6_10 from '../../../content/g6u6/plan/6.6.10.json';
import plan6_6_12 from '../../../content/g6u6/plan/6.6.12.json';
import plan6_6_17 from '../../../content/g6u6/plan/6.6.17.json';
import plan6_6_11 from '../../../content/g6u6/plan/6.6.11.json';
import plan6_6_14 from '../../../content/g6u6/plan/6.6.14.json';
import plan6_6_19 from '../../../content/g6u6/plan/6.6.19.json';
import plan6_6_15 from '../../../content/g6u6/plan/6.6.15.json';
import plan6_6_13 from '../../../content/g6u6/plan/6.6.13.json';
import plan6_6_16 from '../../../content/g6u6/plan/6.6.16.json';
import plan6_6_18 from '../../../content/g6u6/plan/6.6.18.json';
import plan6_7_1 from '../../../content/g6u7/plan/6.7.1.json';
import plan6_7_2 from '../../../content/g6u7/plan/6.7.2.json';
import plan6_7_3 from '../../../content/g6u7/plan/6.7.3.json';
import plan6_7_5 from '../../../content/g6u7/plan/6.7.5.json';
import plan6_7_6 from '../../../content/g6u7/plan/6.7.6.json';
import plan6_7_4 from '../../../content/g6u7/plan/6.7.4.json';
import plan6_7_7 from '../../../content/g6u7/plan/6.7.7.json';
import plan6_7_8 from '../../../content/g6u7/plan/6.7.8.json';
import plan6_7_9 from '../../../content/g6u7/plan/6.7.9.json';
import plan6_8_1 from '../../../content/g6u8/plan/6.8.1.json';
import plan6_7_10 from '../../../content/g6u7/plan/6.7.10.json';
import plan6_7_12 from '../../../content/g6u7/plan/6.7.12.json';
import plan6_7_11 from '../../../content/g6u7/plan/6.7.11.json';
import plan6_7_15 from '../../../content/g6u7/plan/6.7.15.json';
import plan6_7_13 from '../../../content/g6u7/plan/6.7.13.json';
import plan6_7_14 from '../../../content/g6u7/plan/6.7.14.json';
import plan6_7_16 from '../../../content/g6u7/plan/6.7.16.json';
import plan6_7_19 from '../../../content/g6u7/plan/6.7.19.json';
import plan6_7_18 from '../../../content/g6u7/plan/6.7.18.json';
import plan6_7_17 from '../../../content/g6u7/plan/6.7.17.json';
import plan6_8_2 from '../../../content/g6u8/plan/6.8.2.json';
import plan6_8_3 from '../../../content/g6u8/plan/6.8.3.json';
import plan6_8_4 from '../../../content/g6u8/plan/6.8.4.json';
import plan6_8_5 from '../../../content/g6u8/plan/6.8.5.json';
import plan6_8_6 from '../../../content/g6u8/plan/6.8.6.json';
import plan6_8_7 from '../../../content/g6u8/plan/6.8.7.json';
import plan6_8_8 from '../../../content/g6u8/plan/6.8.8.json';
import plan6_8_9 from '../../../content/g6u8/plan/6.8.9.json';
import plan6_8_10 from '../../../content/g6u8/plan/6.8.10.json';
import plan6_8_11 from '../../../content/g6u8/plan/6.8.11.json';
import plan7_6_1 from '../../../content/g7u6/plan/7.6.1.json';
import plan6_8_12 from '../../../content/g6u8/plan/6.8.12.json';
import plan6_8_13 from '../../../content/g6u8/plan/6.8.13.json';
import plan6_8_14 from '../../../content/g6u8/plan/6.8.14.json';
import plan6_8_15 from '../../../content/g6u8/plan/6.8.15.json';
import plan6_8_17 from '../../../content/g6u8/plan/6.8.17.json';
import plan6_8_16 from '../../../content/g6u8/plan/6.8.16.json';
import plan6_8_18 from '../../../content/g6u8/plan/6.8.18.json';
import plan7_6_3 from '../../../content/g7u6/plan/7.6.3.json';
import plan7_6_4 from '../../../content/g7u6/plan/7.6.4.json';
import plan7_6_5 from '../../../content/g7u6/plan/7.6.5.json';
import plan7_6_2 from '../../../content/g7u6/plan/7.6.2.json';
import plan7_8_1 from '../../../content/g7u8/plan/7.8.1.json';
import plan7_6_6 from '../../../content/g7u6/plan/7.6.6.json';
import plan7_6_8 from '../../../content/g7u6/plan/7.6.8.json';
import plan7_6_7 from '../../../content/g7u6/plan/7.6.7.json';
import plan7_7_1 from '../../../content/g7u7/plan/7.7.1.json';
import plan7_6_10 from '../../../content/g7u6/plan/7.6.10.json';
import plan7_6_9 from '../../../content/g7u6/plan/7.6.9.json';
import plan7_8_3 from '../../../content/g7u8/plan/7.8.3.json';
import plan7_6_12 from '../../../content/g7u6/plan/7.6.12.json';
import plan7_6_11 from '../../../content/g7u6/plan/7.6.11.json';
import plan7_8_4 from '../../../content/g7u8/plan/7.8.4.json';
import plan7_8_2 from '../../../content/g7u8/plan/7.8.2.json';
import plan7_7_3 from '../../../content/g7u7/plan/7.7.3.json';
import plan7_6_13 from '../../../content/g7u6/plan/7.6.13.json';
import plan7_6_14 from '../../../content/g7u6/plan/7.6.14.json';
import plan7_7_2 from '../../../content/g7u7/plan/7.7.2.json';
import plan7_7_4 from '../../../content/g7u7/plan/7.7.4.json';
import plan7_6_15 from '../../../content/g7u6/plan/7.6.15.json';
import plan7_8_5 from '../../../content/g7u8/plan/7.8.5.json';
import plan7_6_16 from '../../../content/g7u6/plan/7.6.16.json';
import plan7_8_6 from '../../../content/g7u8/plan/7.8.6.json';
import plan7_6_18 from '../../../content/g7u6/plan/7.6.18.json';
import plan7_6_17 from '../../../content/g7u6/plan/7.6.17.json';
import plan7_6_19 from '../../../content/g7u6/plan/7.6.19.json';
import plan7_7_6 from '../../../content/g7u7/plan/7.7.6.json';
import plan7_7_5 from '../../../content/g7u7/plan/7.7.5.json';
import plan7_8_7 from '../../../content/g7u8/plan/7.8.7.json';
import plan7_6_20 from '../../../content/g7u6/plan/7.6.20.json';
import plan7_6_22 from '../../../content/g7u6/plan/7.6.22.json';
import plan7_6_23 from '../../../content/g7u6/plan/7.6.23.json';
import plan7_6_21 from '../../../content/g7u6/plan/7.6.21.json';
import plan7_7_9 from '../../../content/g7u7/plan/7.7.9.json';
import plan7_7_8 from '../../../content/g7u7/plan/7.7.8.json';
import plan7_8_10 from '../../../content/g7u8/plan/7.8.10.json';
import plan7_8_8 from '../../../content/g7u8/plan/7.8.8.json';
import plan7_7_7 from '../../../content/g7u7/plan/7.7.7.json';
import plan7_8_9 from '../../../content/g7u8/plan/7.8.9.json';
import plan7_7_10 from '../../../content/g7u7/plan/7.7.10.json';
import plan7_8_11 from '../../../content/g7u8/plan/7.8.11.json';
import plan7_7_11 from '../../../content/g7u7/plan/7.7.11.json';
import plan7_8_12 from '../../../content/g7u8/plan/7.8.12.json';
import plan7_8_14 from '../../../content/g7u8/plan/7.8.14.json';
import plan7_7_13 from '../../../content/g7u7/plan/7.7.13.json';
import plan7_7_12 from '../../../content/g7u7/plan/7.7.12.json';
import plan7_8_13 from '../../../content/g7u8/plan/7.8.13.json';
import plan7_7_14 from '../../../content/g7u7/plan/7.7.14.json';
import plan7_8_15 from '../../../content/g7u8/plan/7.8.15.json';
import plan7_7_15 from '../../../content/g7u7/plan/7.7.15.json';
import plan7_7_16 from '../../../content/g7u7/plan/7.7.16.json';
import plan7_8_16 from '../../../content/g7u8/plan/7.8.16.json';
import plan7_8_17 from '../../../content/g7u8/plan/7.8.17.json';
import plan7_7_17 from '../../../content/g7u7/plan/7.7.17.json';
import plan7_8_18 from '../../../content/g7u8/plan/7.8.18.json';
import plan7_8_20 from '../../../content/g7u8/plan/7.8.20.json';
import plan7_8_19 from '../../../content/g7u8/plan/7.8.19.json';

const PLANS: Record<string, PlanLesson> = {
  '6.3.1': plan1 as unknown as PlanLesson,
  '6.3.2': plan2 as unknown as PlanLesson,
  '6.3.3': plan3 as unknown as PlanLesson,
  '6.3.4': plan4 as unknown as PlanLesson,
  '6.3.5': plan5 as unknown as PlanLesson,
  '6.3.6': plan6 as unknown as PlanLesson,
  '6.3.7': plan7 as unknown as PlanLesson,
  '6.3.8': plan8 as unknown as PlanLesson,
  '6.3.9': plan9 as unknown as PlanLesson,
  '6.3.10': plan10 as unknown as PlanLesson,
  '6.3.11': plan11 as unknown as PlanLesson,
  '6.3.12': plan12 as unknown as PlanLesson,
  '6.3.13': plan13 as unknown as PlanLesson,
  '6.3.14': plan14 as unknown as PlanLesson,
  '6.3.15': plan15 as unknown as PlanLesson,
  '6.3.16': plan16 as unknown as PlanLesson,
  '6.3.17': plan17 as unknown as PlanLesson,
  '6.5.1': plan6_5_1 as unknown as PlanLesson,
  '6.5.3': plan6_5_3 as unknown as PlanLesson,
  '6.5.4': plan6_5_4 as unknown as PlanLesson,
  '6.5.6': plan6_5_6 as unknown as PlanLesson,
  '6.5.7': plan6_5_7 as unknown as PlanLesson,
  '6.5.2': plan6_5_2 as unknown as PlanLesson,
  '6.5.5': plan6_5_5 as unknown as PlanLesson,
  '6.5.10': plan6_5_10 as unknown as PlanLesson,
  '6.5.11': plan6_5_11 as unknown as PlanLesson,
  '6.5.8': plan6_5_8 as unknown as PlanLesson,
  '6.5.9': plan6_5_9 as unknown as PlanLesson,
  '6.5.14': plan6_5_14 as unknown as PlanLesson,
  '6.5.12': plan6_5_12 as unknown as PlanLesson,
  '6.5.13': plan6_5_13 as unknown as PlanLesson,
  '6.5.15': plan6_5_15 as unknown as PlanLesson,
  '6.6.7': plan6_6_7 as unknown as PlanLesson,
  '6.6.1': plan6_6_1 as unknown as PlanLesson,
  '6.6.2': plan6_6_2 as unknown as PlanLesson,
  '6.6.3': plan6_6_3 as unknown as PlanLesson,
  '6.6.4': plan6_6_4 as unknown as PlanLesson,
  '6.6.5': plan6_6_5 as unknown as PlanLesson,
  '6.6.6': plan6_6_6 as unknown as PlanLesson,
  '6.6.8': plan6_6_8 as unknown as PlanLesson,
  '6.6.9': plan6_6_9 as unknown as PlanLesson,
  '6.6.10': plan6_6_10 as unknown as PlanLesson,
  '6.6.12': plan6_6_12 as unknown as PlanLesson,
  '6.6.17': plan6_6_17 as unknown as PlanLesson,
  '6.6.11': plan6_6_11 as unknown as PlanLesson,
  '6.6.14': plan6_6_14 as unknown as PlanLesson,
  '6.6.19': plan6_6_19 as unknown as PlanLesson,
  '6.6.15': plan6_6_15 as unknown as PlanLesson,
  '6.6.13': plan6_6_13 as unknown as PlanLesson,
  '6.6.16': plan6_6_16 as unknown as PlanLesson,
  '6.6.18': plan6_6_18 as unknown as PlanLesson,
  '6.7.1': plan6_7_1 as unknown as PlanLesson,
  '6.7.2': plan6_7_2 as unknown as PlanLesson,
  '6.7.3': plan6_7_3 as unknown as PlanLesson,
  '6.7.5': plan6_7_5 as unknown as PlanLesson,
  '6.7.6': plan6_7_6 as unknown as PlanLesson,
  '6.7.4': plan6_7_4 as unknown as PlanLesson,
  '6.7.7': plan6_7_7 as unknown as PlanLesson,
  '6.7.8': plan6_7_8 as unknown as PlanLesson,
  '6.7.9': plan6_7_9 as unknown as PlanLesson,
  '6.8.1': plan6_8_1 as unknown as PlanLesson,
  '6.7.10': plan6_7_10 as unknown as PlanLesson,
  '6.7.12': plan6_7_12 as unknown as PlanLesson,
  '6.7.11': plan6_7_11 as unknown as PlanLesson,
  '6.7.15': plan6_7_15 as unknown as PlanLesson,
  '6.7.13': plan6_7_13 as unknown as PlanLesson,
  '6.7.14': plan6_7_14 as unknown as PlanLesson,
  '6.7.16': plan6_7_16 as unknown as PlanLesson,
  '6.7.19': plan6_7_19 as unknown as PlanLesson,
  '6.7.18': plan6_7_18 as unknown as PlanLesson,
  '6.7.17': plan6_7_17 as unknown as PlanLesson,
  '6.8.2': plan6_8_2 as unknown as PlanLesson,
  '6.8.3': plan6_8_3 as unknown as PlanLesson,
  '6.8.4': plan6_8_4 as unknown as PlanLesson,
  '6.8.5': plan6_8_5 as unknown as PlanLesson,
  '6.8.6': plan6_8_6 as unknown as PlanLesson,
  '6.8.7': plan6_8_7 as unknown as PlanLesson,
  '6.8.8': plan6_8_8 as unknown as PlanLesson,
  '6.8.9': plan6_8_9 as unknown as PlanLesson,
  '6.8.10': plan6_8_10 as unknown as PlanLesson,
  '6.8.11': plan6_8_11 as unknown as PlanLesson,
  '7.6.1': plan7_6_1 as unknown as PlanLesson,
  '6.8.12': plan6_8_12 as unknown as PlanLesson,
  '6.8.13': plan6_8_13 as unknown as PlanLesson,
  '6.8.14': plan6_8_14 as unknown as PlanLesson,
  '6.8.15': plan6_8_15 as unknown as PlanLesson,
  '6.8.17': plan6_8_17 as unknown as PlanLesson,
  '6.8.16': plan6_8_16 as unknown as PlanLesson,
  '6.8.18': plan6_8_18 as unknown as PlanLesson,
  '7.6.3': plan7_6_3 as unknown as PlanLesson,
  '7.6.4': plan7_6_4 as unknown as PlanLesson,
  '7.6.5': plan7_6_5 as unknown as PlanLesson,
  '7.6.2': plan7_6_2 as unknown as PlanLesson,
  '7.8.1': plan7_8_1 as unknown as PlanLesson,
  '7.6.6': plan7_6_6 as unknown as PlanLesson,
  '7.6.8': plan7_6_8 as unknown as PlanLesson,
  '7.6.7': plan7_6_7 as unknown as PlanLesson,
  '7.7.1': plan7_7_1 as unknown as PlanLesson,
  '7.6.10': plan7_6_10 as unknown as PlanLesson,
  '7.6.9': plan7_6_9 as unknown as PlanLesson,
  '7.8.3': plan7_8_3 as unknown as PlanLesson,
  '7.6.12': plan7_6_12 as unknown as PlanLesson,
  '7.6.11': plan7_6_11 as unknown as PlanLesson,
  '7.8.4': plan7_8_4 as unknown as PlanLesson,
  '7.8.2': plan7_8_2 as unknown as PlanLesson,
  '7.7.3': plan7_7_3 as unknown as PlanLesson,
  '7.6.13': plan7_6_13 as unknown as PlanLesson,
  '7.6.14': plan7_6_14 as unknown as PlanLesson,
  '7.7.2': plan7_7_2 as unknown as PlanLesson,
  '7.7.4': plan7_7_4 as unknown as PlanLesson,
  '7.6.15': plan7_6_15 as unknown as PlanLesson,
  '7.8.5': plan7_8_5 as unknown as PlanLesson,
  '7.6.16': plan7_6_16 as unknown as PlanLesson,
  '7.8.6': plan7_8_6 as unknown as PlanLesson,
  '7.6.18': plan7_6_18 as unknown as PlanLesson,
  '7.6.17': plan7_6_17 as unknown as PlanLesson,
  '7.6.19': plan7_6_19 as unknown as PlanLesson,
  '7.7.6': plan7_7_6 as unknown as PlanLesson,
  '7.7.5': plan7_7_5 as unknown as PlanLesson,
  '7.8.7': plan7_8_7 as unknown as PlanLesson,
  '7.6.20': plan7_6_20 as unknown as PlanLesson,
  '7.6.22': plan7_6_22 as unknown as PlanLesson,
  '7.6.23': plan7_6_23 as unknown as PlanLesson,
  '7.6.21': plan7_6_21 as unknown as PlanLesson,
  '7.7.9': plan7_7_9 as unknown as PlanLesson,
  '7.7.8': plan7_7_8 as unknown as PlanLesson,
  '7.8.10': plan7_8_10 as unknown as PlanLesson,
  '7.8.8': plan7_8_8 as unknown as PlanLesson,
  '7.7.7': plan7_7_7 as unknown as PlanLesson,
  '7.8.9': plan7_8_9 as unknown as PlanLesson,
  '7.7.10': plan7_7_10 as unknown as PlanLesson,
  '7.8.11': plan7_8_11 as unknown as PlanLesson,
  '7.7.11': plan7_7_11 as unknown as PlanLesson,
  '7.8.12': plan7_8_12 as unknown as PlanLesson,
  '7.8.14': plan7_8_14 as unknown as PlanLesson,
  '7.7.13': plan7_7_13 as unknown as PlanLesson,
  '7.7.12': plan7_7_12 as unknown as PlanLesson,
  '7.8.13': plan7_8_13 as unknown as PlanLesson,
  '7.7.14': plan7_7_14 as unknown as PlanLesson,
  '7.8.15': plan7_8_15 as unknown as PlanLesson,
  '7.7.15': plan7_7_15 as unknown as PlanLesson,
  '7.7.16': plan7_7_16 as unknown as PlanLesson,
  '7.8.16': plan7_8_16 as unknown as PlanLesson,
  '7.8.17': plan7_8_17 as unknown as PlanLesson,
  '7.7.17': plan7_7_17 as unknown as PlanLesson,
  '7.8.18': plan7_8_18 as unknown as PlanLesson,
  '7.8.20': plan7_8_20 as unknown as PlanLesson,
  '7.8.19': plan7_8_19 as unknown as PlanLesson,
};

export const PLANNED = Object.keys(PLANS);
export const getPlan = (code: string): PlanLesson | null => PLANS[code] ?? null;
