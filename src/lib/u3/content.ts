/**
 * The Unit 3 content the app ships with: the unit, the routine catalog, and
 * each built lesson's IM and Premo layers. Static imports, so the build fails
 * loudly if a file is missing. Run `npm run check:u3` before committing.
 */
import type { ImLesson, PremoLesson, Routine, U3Lesson, Unit } from './types';
import { plainMath } from './toCollab';
import unitJson from '../../../content/u3/unit.json';
import unit65Json from '../../../content/g6u5/unit.json';
import unit66Json from '../../../content/g6u6/unit.json';
import unit67Json from '../../../content/g6u7/unit.json';
import unit68Json from '../../../content/g6u8/unit.json';
import unit76Json from '../../../content/g7u6/unit.json';
import unit77Json from '../../../content/g7u7/unit.json';
import unit78Json from '../../../content/g7u8/unit.json';
import routinesJson from '../../../content/routines.json';
import im1 from '../../../content/u3/im/6.3.1.json';
import im2 from '../../../content/u3/im/6.3.2.json';
import im3 from '../../../content/u3/im/6.3.3.json';
import im4 from '../../../content/u3/im/6.3.4.json';
import im5 from '../../../content/u3/im/6.3.5.json';
import im6 from '../../../content/u3/im/6.3.6.json';
import im7 from '../../../content/u3/im/6.3.7.json';
import im8 from '../../../content/u3/im/6.3.8.json';
import im9 from '../../../content/u3/im/6.3.9.json';
import im10 from '../../../content/u3/im/6.3.10.json';
import im11 from '../../../content/u3/im/6.3.11.json';
import im12 from '../../../content/u3/im/6.3.12.json';
import im13 from '../../../content/u3/im/6.3.13.json';
import im14 from '../../../content/u3/im/6.3.14.json';
import im15 from '../../../content/u3/im/6.3.15.json';
import im16 from '../../../content/u3/im/6.3.16.json';
import im17 from '../../../content/u3/im/6.3.17.json';
import im6_5_1 from '../../../content/g6u5/im/6.5.1.json';
import im6_5_3 from '../../../content/g6u5/im/6.5.3.json';
import im6_5_4 from '../../../content/g6u5/im/6.5.4.json';
import im6_5_6 from '../../../content/g6u5/im/6.5.6.json';
import im6_5_7 from '../../../content/g6u5/im/6.5.7.json';
import im6_5_2 from '../../../content/g6u5/im/6.5.2.json';
import im6_5_5 from '../../../content/g6u5/im/6.5.5.json';
import im6_5_10 from '../../../content/g6u5/im/6.5.10.json';
import im6_5_11 from '../../../content/g6u5/im/6.5.11.json';
import im6_5_8 from '../../../content/g6u5/im/6.5.8.json';
import im6_5_9 from '../../../content/g6u5/im/6.5.9.json';
import im6_5_14 from '../../../content/g6u5/im/6.5.14.json';
import im6_5_12 from '../../../content/g6u5/im/6.5.12.json';
import im6_5_13 from '../../../content/g6u5/im/6.5.13.json';
import im6_5_15 from '../../../content/g6u5/im/6.5.15.json';
import im6_6_7 from '../../../content/g6u6/im/6.6.7.json';
import im6_6_1 from '../../../content/g6u6/im/6.6.1.json';
import im6_6_2 from '../../../content/g6u6/im/6.6.2.json';
import im6_6_3 from '../../../content/g6u6/im/6.6.3.json';
import im6_6_4 from '../../../content/g6u6/im/6.6.4.json';
import im6_6_5 from '../../../content/g6u6/im/6.6.5.json';
import im6_6_6 from '../../../content/g6u6/im/6.6.6.json';
import im6_6_8 from '../../../content/g6u6/im/6.6.8.json';
import im6_6_9 from '../../../content/g6u6/im/6.6.9.json';
import im6_6_10 from '../../../content/g6u6/im/6.6.10.json';
import im6_6_12 from '../../../content/g6u6/im/6.6.12.json';
import im6_6_17 from '../../../content/g6u6/im/6.6.17.json';
import im6_6_11 from '../../../content/g6u6/im/6.6.11.json';
import im6_6_14 from '../../../content/g6u6/im/6.6.14.json';
import im6_6_19 from '../../../content/g6u6/im/6.6.19.json';
import im6_6_15 from '../../../content/g6u6/im/6.6.15.json';
import im6_6_13 from '../../../content/g6u6/im/6.6.13.json';
import im6_6_16 from '../../../content/g6u6/im/6.6.16.json';
import im6_6_18 from '../../../content/g6u6/im/6.6.18.json';
import im6_7_1 from '../../../content/g6u7/im/6.7.1.json';
import im6_7_2 from '../../../content/g6u7/im/6.7.2.json';
import im6_7_3 from '../../../content/g6u7/im/6.7.3.json';
import im6_7_5 from '../../../content/g6u7/im/6.7.5.json';
import im6_7_6 from '../../../content/g6u7/im/6.7.6.json';
import im6_7_4 from '../../../content/g6u7/im/6.7.4.json';
import im6_7_7 from '../../../content/g6u7/im/6.7.7.json';
import im6_7_8 from '../../../content/g6u7/im/6.7.8.json';
import im6_7_9 from '../../../content/g6u7/im/6.7.9.json';
import im6_8_1 from '../../../content/g6u8/im/6.8.1.json';
import im6_7_10 from '../../../content/g6u7/im/6.7.10.json';
import im6_7_12 from '../../../content/g6u7/im/6.7.12.json';
import im6_7_11 from '../../../content/g6u7/im/6.7.11.json';
import im6_7_15 from '../../../content/g6u7/im/6.7.15.json';
import im6_7_13 from '../../../content/g6u7/im/6.7.13.json';
import im6_7_14 from '../../../content/g6u7/im/6.7.14.json';
import im6_7_16 from '../../../content/g6u7/im/6.7.16.json';
import im6_7_19 from '../../../content/g6u7/im/6.7.19.json';
import im6_7_18 from '../../../content/g6u7/im/6.7.18.json';
import im6_7_17 from '../../../content/g6u7/im/6.7.17.json';
import im6_8_2 from '../../../content/g6u8/im/6.8.2.json';
import im6_8_3 from '../../../content/g6u8/im/6.8.3.json';
import im6_8_4 from '../../../content/g6u8/im/6.8.4.json';
import im6_8_5 from '../../../content/g6u8/im/6.8.5.json';
import im6_8_6 from '../../../content/g6u8/im/6.8.6.json';
import im6_8_7 from '../../../content/g6u8/im/6.8.7.json';
import im6_8_8 from '../../../content/g6u8/im/6.8.8.json';
import im6_8_9 from '../../../content/g6u8/im/6.8.9.json';
import im6_8_10 from '../../../content/g6u8/im/6.8.10.json';
import im6_8_11 from '../../../content/g6u8/im/6.8.11.json';
import im7_6_1 from '../../../content/g7u6/im/7.6.1.json';
import im6_8_12 from '../../../content/g6u8/im/6.8.12.json';
import im6_8_13 from '../../../content/g6u8/im/6.8.13.json';
import im6_8_14 from '../../../content/g6u8/im/6.8.14.json';
import im6_8_15 from '../../../content/g6u8/im/6.8.15.json';
import im6_8_17 from '../../../content/g6u8/im/6.8.17.json';
import im6_8_16 from '../../../content/g6u8/im/6.8.16.json';
import im6_8_18 from '../../../content/g6u8/im/6.8.18.json';
import im7_6_3 from '../../../content/g7u6/im/7.6.3.json';
import im7_6_4 from '../../../content/g7u6/im/7.6.4.json';
import im7_6_5 from '../../../content/g7u6/im/7.6.5.json';
import im7_6_2 from '../../../content/g7u6/im/7.6.2.json';
import im7_8_1 from '../../../content/g7u8/im/7.8.1.json';
import im7_6_6 from '../../../content/g7u6/im/7.6.6.json';
import im7_6_8 from '../../../content/g7u6/im/7.6.8.json';
import im7_6_7 from '../../../content/g7u6/im/7.6.7.json';
import im7_7_1 from '../../../content/g7u7/im/7.7.1.json';
import im7_6_10 from '../../../content/g7u6/im/7.6.10.json';
import im7_6_9 from '../../../content/g7u6/im/7.6.9.json';
import im7_8_3 from '../../../content/g7u8/im/7.8.3.json';
import im7_6_12 from '../../../content/g7u6/im/7.6.12.json';
import im7_6_11 from '../../../content/g7u6/im/7.6.11.json';
import im7_8_4 from '../../../content/g7u8/im/7.8.4.json';
import im7_8_2 from '../../../content/g7u8/im/7.8.2.json';
import im7_7_3 from '../../../content/g7u7/im/7.7.3.json';
import im7_6_13 from '../../../content/g7u6/im/7.6.13.json';
import im7_6_14 from '../../../content/g7u6/im/7.6.14.json';
import im7_7_2 from '../../../content/g7u7/im/7.7.2.json';
import im7_7_4 from '../../../content/g7u7/im/7.7.4.json';
import im7_6_15 from '../../../content/g7u6/im/7.6.15.json';
import im7_8_5 from '../../../content/g7u8/im/7.8.5.json';
import im7_6_16 from '../../../content/g7u6/im/7.6.16.json';
import im7_8_6 from '../../../content/g7u8/im/7.8.6.json';
import im7_6_18 from '../../../content/g7u6/im/7.6.18.json';
import im7_6_17 from '../../../content/g7u6/im/7.6.17.json';
import im7_6_19 from '../../../content/g7u6/im/7.6.19.json';
import im7_7_6 from '../../../content/g7u7/im/7.7.6.json';
import im7_7_5 from '../../../content/g7u7/im/7.7.5.json';
import im7_8_7 from '../../../content/g7u8/im/7.8.7.json';
import im7_6_20 from '../../../content/g7u6/im/7.6.20.json';
import im7_6_22 from '../../../content/g7u6/im/7.6.22.json';
import im7_6_23 from '../../../content/g7u6/im/7.6.23.json';
import im7_6_21 from '../../../content/g7u6/im/7.6.21.json';
import im7_7_9 from '../../../content/g7u7/im/7.7.9.json';
import im7_7_8 from '../../../content/g7u7/im/7.7.8.json';
import im7_8_10 from '../../../content/g7u8/im/7.8.10.json';
import im7_8_8 from '../../../content/g7u8/im/7.8.8.json';
import im7_7_7 from '../../../content/g7u7/im/7.7.7.json';
import im7_8_9 from '../../../content/g7u8/im/7.8.9.json';
import im7_7_10 from '../../../content/g7u7/im/7.7.10.json';
import im7_8_11 from '../../../content/g7u8/im/7.8.11.json';
import im7_7_11 from '../../../content/g7u7/im/7.7.11.json';
import im7_8_12 from '../../../content/g7u8/im/7.8.12.json';
import im7_8_14 from '../../../content/g7u8/im/7.8.14.json';
import im7_7_13 from '../../../content/g7u7/im/7.7.13.json';
import im7_7_12 from '../../../content/g7u7/im/7.7.12.json';
import im7_8_13 from '../../../content/g7u8/im/7.8.13.json';
import im7_7_14 from '../../../content/g7u7/im/7.7.14.json';
import im7_8_15 from '../../../content/g7u8/im/7.8.15.json';
import im7_7_15 from '../../../content/g7u7/im/7.7.15.json';
import im7_7_16 from '../../../content/g7u7/im/7.7.16.json';
import im7_8_16 from '../../../content/g7u8/im/7.8.16.json';
import im7_8_17 from '../../../content/g7u8/im/7.8.17.json';
import im7_7_17 from '../../../content/g7u7/im/7.7.17.json';
import im7_8_18 from '../../../content/g7u8/im/7.8.18.json';
import im7_8_20 from '../../../content/g7u8/im/7.8.20.json';
import im7_8_19 from '../../../content/g7u8/im/7.8.19.json';
import premo1 from '../../../content/u3/premo/6.3.1.json';
import premo2 from '../../../content/u3/premo/6.3.2.json';
import premo3 from '../../../content/u3/premo/6.3.3.json';
import premo4 from '../../../content/u3/premo/6.3.4.json';
import premo5 from '../../../content/u3/premo/6.3.5.json';
import premo6 from '../../../content/u3/premo/6.3.6.json';
import premo7 from '../../../content/u3/premo/6.3.7.json';
import premo8 from '../../../content/u3/premo/6.3.8.json';
import premo9 from '../../../content/u3/premo/6.3.9.json';
import premo10 from '../../../content/u3/premo/6.3.10.json';
import premo11 from '../../../content/u3/premo/6.3.11.json';
import premo12 from '../../../content/u3/premo/6.3.12.json';
import premo13 from '../../../content/u3/premo/6.3.13.json';
import premo14 from '../../../content/u3/premo/6.3.14.json';
import premo15 from '../../../content/u3/premo/6.3.15.json';
import premo16 from '../../../content/u3/premo/6.3.16.json';
import premo17 from '../../../content/u3/premo/6.3.17.json';
import premo6_5_1 from '../../../content/g6u5/premo/6.5.1.json';
import premo6_5_3 from '../../../content/g6u5/premo/6.5.3.json';
import premo6_5_4 from '../../../content/g6u5/premo/6.5.4.json';
import premo6_5_6 from '../../../content/g6u5/premo/6.5.6.json';
import premo6_5_7 from '../../../content/g6u5/premo/6.5.7.json';
import premo6_5_2 from '../../../content/g6u5/premo/6.5.2.json';
import premo6_5_5 from '../../../content/g6u5/premo/6.5.5.json';
import premo6_5_10 from '../../../content/g6u5/premo/6.5.10.json';
import premo6_5_11 from '../../../content/g6u5/premo/6.5.11.json';
import premo6_5_8 from '../../../content/g6u5/premo/6.5.8.json';
import premo6_5_9 from '../../../content/g6u5/premo/6.5.9.json';
import premo6_5_14 from '../../../content/g6u5/premo/6.5.14.json';
import premo6_5_12 from '../../../content/g6u5/premo/6.5.12.json';
import premo6_5_13 from '../../../content/g6u5/premo/6.5.13.json';
import premo6_5_15 from '../../../content/g6u5/premo/6.5.15.json';
import premo6_6_7 from '../../../content/g6u6/premo/6.6.7.json';
import premo6_6_1 from '../../../content/g6u6/premo/6.6.1.json';
import premo6_6_2 from '../../../content/g6u6/premo/6.6.2.json';
import premo6_6_3 from '../../../content/g6u6/premo/6.6.3.json';
import premo6_6_4 from '../../../content/g6u6/premo/6.6.4.json';
import premo6_6_5 from '../../../content/g6u6/premo/6.6.5.json';
import premo6_6_6 from '../../../content/g6u6/premo/6.6.6.json';
import premo6_6_8 from '../../../content/g6u6/premo/6.6.8.json';
import premo6_6_9 from '../../../content/g6u6/premo/6.6.9.json';
import premo6_6_10 from '../../../content/g6u6/premo/6.6.10.json';
import premo6_6_12 from '../../../content/g6u6/premo/6.6.12.json';
import premo6_6_17 from '../../../content/g6u6/premo/6.6.17.json';
import premo6_6_11 from '../../../content/g6u6/premo/6.6.11.json';
import premo6_6_14 from '../../../content/g6u6/premo/6.6.14.json';
import premo6_6_19 from '../../../content/g6u6/premo/6.6.19.json';
import premo6_6_15 from '../../../content/g6u6/premo/6.6.15.json';
import premo6_6_13 from '../../../content/g6u6/premo/6.6.13.json';
import premo6_6_16 from '../../../content/g6u6/premo/6.6.16.json';
import premo6_6_18 from '../../../content/g6u6/premo/6.6.18.json';
import premo6_7_1 from '../../../content/g6u7/premo/6.7.1.json';
import premo6_7_2 from '../../../content/g6u7/premo/6.7.2.json';
import premo6_7_3 from '../../../content/g6u7/premo/6.7.3.json';
import premo6_7_5 from '../../../content/g6u7/premo/6.7.5.json';
import premo6_7_6 from '../../../content/g6u7/premo/6.7.6.json';
import premo6_7_4 from '../../../content/g6u7/premo/6.7.4.json';
import premo6_7_7 from '../../../content/g6u7/premo/6.7.7.json';
import premo6_7_8 from '../../../content/g6u7/premo/6.7.8.json';
import premo6_7_9 from '../../../content/g6u7/premo/6.7.9.json';
import premo6_8_1 from '../../../content/g6u8/premo/6.8.1.json';
import premo6_7_10 from '../../../content/g6u7/premo/6.7.10.json';
import premo6_7_12 from '../../../content/g6u7/premo/6.7.12.json';
import premo6_7_11 from '../../../content/g6u7/premo/6.7.11.json';
import premo6_7_15 from '../../../content/g6u7/premo/6.7.15.json';
import premo6_7_13 from '../../../content/g6u7/premo/6.7.13.json';
import premo6_7_14 from '../../../content/g6u7/premo/6.7.14.json';
import premo6_7_16 from '../../../content/g6u7/premo/6.7.16.json';
import premo6_7_19 from '../../../content/g6u7/premo/6.7.19.json';
import premo6_7_18 from '../../../content/g6u7/premo/6.7.18.json';
import premo6_7_17 from '../../../content/g6u7/premo/6.7.17.json';
import premo6_8_2 from '../../../content/g6u8/premo/6.8.2.json';
import premo6_8_3 from '../../../content/g6u8/premo/6.8.3.json';
import premo6_8_4 from '../../../content/g6u8/premo/6.8.4.json';
import premo6_8_5 from '../../../content/g6u8/premo/6.8.5.json';
import premo6_8_6 from '../../../content/g6u8/premo/6.8.6.json';
import premo6_8_7 from '../../../content/g6u8/premo/6.8.7.json';
import premo6_8_8 from '../../../content/g6u8/premo/6.8.8.json';
import premo6_8_9 from '../../../content/g6u8/premo/6.8.9.json';
import premo6_8_10 from '../../../content/g6u8/premo/6.8.10.json';
import premo6_8_11 from '../../../content/g6u8/premo/6.8.11.json';
import premo7_6_1 from '../../../content/g7u6/premo/7.6.1.json';
import premo6_8_12 from '../../../content/g6u8/premo/6.8.12.json';
import premo6_8_13 from '../../../content/g6u8/premo/6.8.13.json';
import premo6_8_14 from '../../../content/g6u8/premo/6.8.14.json';
import premo6_8_15 from '../../../content/g6u8/premo/6.8.15.json';
import premo6_8_17 from '../../../content/g6u8/premo/6.8.17.json';
import premo6_8_16 from '../../../content/g6u8/premo/6.8.16.json';
import premo6_8_18 from '../../../content/g6u8/premo/6.8.18.json';
import premo7_6_3 from '../../../content/g7u6/premo/7.6.3.json';
import premo7_6_4 from '../../../content/g7u6/premo/7.6.4.json';
import premo7_6_5 from '../../../content/g7u6/premo/7.6.5.json';
import premo7_6_2 from '../../../content/g7u6/premo/7.6.2.json';
import premo7_8_1 from '../../../content/g7u8/premo/7.8.1.json';
import premo7_6_6 from '../../../content/g7u6/premo/7.6.6.json';
import premo7_6_8 from '../../../content/g7u6/premo/7.6.8.json';
import premo7_6_7 from '../../../content/g7u6/premo/7.6.7.json';
import premo7_7_1 from '../../../content/g7u7/premo/7.7.1.json';
import premo7_6_10 from '../../../content/g7u6/premo/7.6.10.json';
import premo7_6_9 from '../../../content/g7u6/premo/7.6.9.json';
import premo7_8_3 from '../../../content/g7u8/premo/7.8.3.json';
import premo7_6_12 from '../../../content/g7u6/premo/7.6.12.json';
import premo7_6_11 from '../../../content/g7u6/premo/7.6.11.json';
import premo7_8_4 from '../../../content/g7u8/premo/7.8.4.json';
import premo7_8_2 from '../../../content/g7u8/premo/7.8.2.json';
import premo7_7_3 from '../../../content/g7u7/premo/7.7.3.json';
import premo7_6_13 from '../../../content/g7u6/premo/7.6.13.json';
import premo7_6_14 from '../../../content/g7u6/premo/7.6.14.json';
import premo7_7_2 from '../../../content/g7u7/premo/7.7.2.json';
import premo7_7_4 from '../../../content/g7u7/premo/7.7.4.json';
import premo7_6_15 from '../../../content/g7u6/premo/7.6.15.json';
import premo7_8_5 from '../../../content/g7u8/premo/7.8.5.json';
import premo7_6_16 from '../../../content/g7u6/premo/7.6.16.json';
import premo7_8_6 from '../../../content/g7u8/premo/7.8.6.json';
import premo7_6_18 from '../../../content/g7u6/premo/7.6.18.json';
import premo7_6_17 from '../../../content/g7u6/premo/7.6.17.json';
import premo7_6_19 from '../../../content/g7u6/premo/7.6.19.json';
import premo7_7_6 from '../../../content/g7u7/premo/7.7.6.json';
import premo7_7_5 from '../../../content/g7u7/premo/7.7.5.json';
import premo7_8_7 from '../../../content/g7u8/premo/7.8.7.json';
import premo7_6_20 from '../../../content/g7u6/premo/7.6.20.json';
import premo7_6_22 from '../../../content/g7u6/premo/7.6.22.json';
import premo7_6_23 from '../../../content/g7u6/premo/7.6.23.json';
import premo7_6_21 from '../../../content/g7u6/premo/7.6.21.json';
import premo7_7_9 from '../../../content/g7u7/premo/7.7.9.json';
import premo7_7_8 from '../../../content/g7u7/premo/7.7.8.json';
import premo7_8_10 from '../../../content/g7u8/premo/7.8.10.json';
import premo7_8_8 from '../../../content/g7u8/premo/7.8.8.json';
import premo7_7_7 from '../../../content/g7u7/premo/7.7.7.json';
import premo7_8_9 from '../../../content/g7u8/premo/7.8.9.json';
import premo7_7_10 from '../../../content/g7u7/premo/7.7.10.json';
import premo7_8_11 from '../../../content/g7u8/premo/7.8.11.json';
import premo7_7_11 from '../../../content/g7u7/premo/7.7.11.json';
import premo7_8_12 from '../../../content/g7u8/premo/7.8.12.json';
import premo7_8_14 from '../../../content/g7u8/premo/7.8.14.json';
import premo7_7_13 from '../../../content/g7u7/premo/7.7.13.json';
import premo7_7_12 from '../../../content/g7u7/premo/7.7.12.json';
import premo7_8_13 from '../../../content/g7u8/premo/7.8.13.json';
import premo7_7_14 from '../../../content/g7u7/premo/7.7.14.json';
import premo7_8_15 from '../../../content/g7u8/premo/7.8.15.json';
import premo7_7_15 from '../../../content/g7u7/premo/7.7.15.json';
import premo7_7_16 from '../../../content/g7u7/premo/7.7.16.json';
import premo7_8_16 from '../../../content/g7u8/premo/7.8.16.json';
import premo7_8_17 from '../../../content/g7u8/premo/7.8.17.json';
import premo7_7_17 from '../../../content/g7u7/premo/7.7.17.json';
import premo7_8_18 from '../../../content/g7u8/premo/7.8.18.json';
import premo7_8_20 from '../../../content/g7u8/premo/7.8.20.json';
import premo7_8_19 from '../../../content/g7u8/premo/7.8.19.json';
import img1 from '../../../content/u3/images/6.3.1.json';
import img2 from '../../../content/u3/images/6.3.2.json';
import img3 from '../../../content/u3/images/6.3.3.json';
import img4 from '../../../content/u3/images/6.3.4.json';
import img5 from '../../../content/u3/images/6.3.5.json';
import img6 from '../../../content/u3/images/6.3.6.json';
import img7 from '../../../content/u3/images/6.3.7.json';
import img8 from '../../../content/u3/images/6.3.8.json';
import img9 from '../../../content/u3/images/6.3.9.json';
import img10 from '../../../content/u3/images/6.3.10.json';
import img11 from '../../../content/u3/images/6.3.11.json';
import img12 from '../../../content/u3/images/6.3.12.json';
import img13 from '../../../content/u3/images/6.3.13.json';
import img14 from '../../../content/u3/images/6.3.14.json';
import img15 from '../../../content/u3/images/6.3.15.json';
import img16 from '../../../content/u3/images/6.3.16.json';
import img17 from '../../../content/u3/images/6.3.17.json';
import img6_5_1 from '../../../content/g6u5/images/6.5.1.json';
import img6_5_3 from '../../../content/g6u5/images/6.5.3.json';
import img6_5_4 from '../../../content/g6u5/images/6.5.4.json';
import img6_5_6 from '../../../content/g6u5/images/6.5.6.json';
import img6_5_7 from '../../../content/g6u5/images/6.5.7.json';
import img6_5_2 from '../../../content/g6u5/images/6.5.2.json';
import img6_5_5 from '../../../content/g6u5/images/6.5.5.json';
import img6_5_10 from '../../../content/g6u5/images/6.5.10.json';
import img6_5_11 from '../../../content/g6u5/images/6.5.11.json';
import img6_5_8 from '../../../content/g6u5/images/6.5.8.json';
import img6_5_9 from '../../../content/g6u5/images/6.5.9.json';
import img6_5_14 from '../../../content/g6u5/images/6.5.14.json';
import img6_5_12 from '../../../content/g6u5/images/6.5.12.json';
import img6_5_13 from '../../../content/g6u5/images/6.5.13.json';
import img6_5_15 from '../../../content/g6u5/images/6.5.15.json';
import img6_6_7 from '../../../content/g6u6/images/6.6.7.json';
import img6_6_1 from '../../../content/g6u6/images/6.6.1.json';
import img6_6_2 from '../../../content/g6u6/images/6.6.2.json';
import img6_6_3 from '../../../content/g6u6/images/6.6.3.json';
import img6_6_4 from '../../../content/g6u6/images/6.6.4.json';
import img6_6_5 from '../../../content/g6u6/images/6.6.5.json';
import img6_6_6 from '../../../content/g6u6/images/6.6.6.json';
import img6_6_8 from '../../../content/g6u6/images/6.6.8.json';
import img6_6_9 from '../../../content/g6u6/images/6.6.9.json';
import img6_6_10 from '../../../content/g6u6/images/6.6.10.json';
import img6_6_12 from '../../../content/g6u6/images/6.6.12.json';
import img6_6_17 from '../../../content/g6u6/images/6.6.17.json';
import img6_6_11 from '../../../content/g6u6/images/6.6.11.json';
import img6_6_14 from '../../../content/g6u6/images/6.6.14.json';
import img6_6_19 from '../../../content/g6u6/images/6.6.19.json';
import img6_6_15 from '../../../content/g6u6/images/6.6.15.json';
import img6_6_13 from '../../../content/g6u6/images/6.6.13.json';
import img6_6_16 from '../../../content/g6u6/images/6.6.16.json';
import img6_6_18 from '../../../content/g6u6/images/6.6.18.json';
import img6_7_1 from '../../../content/g6u7/images/6.7.1.json';
import img6_7_2 from '../../../content/g6u7/images/6.7.2.json';
import img6_7_3 from '../../../content/g6u7/images/6.7.3.json';
import img6_7_5 from '../../../content/g6u7/images/6.7.5.json';
import img6_7_6 from '../../../content/g6u7/images/6.7.6.json';
import img6_7_4 from '../../../content/g6u7/images/6.7.4.json';
import img6_7_7 from '../../../content/g6u7/images/6.7.7.json';
import img6_7_8 from '../../../content/g6u7/images/6.7.8.json';
import img6_7_9 from '../../../content/g6u7/images/6.7.9.json';
import img6_8_1 from '../../../content/g6u8/images/6.8.1.json';
import img6_7_10 from '../../../content/g6u7/images/6.7.10.json';
import img6_7_12 from '../../../content/g6u7/images/6.7.12.json';
import img6_7_11 from '../../../content/g6u7/images/6.7.11.json';
import img6_7_15 from '../../../content/g6u7/images/6.7.15.json';
import img6_7_13 from '../../../content/g6u7/images/6.7.13.json';
import img6_7_14 from '../../../content/g6u7/images/6.7.14.json';
import img6_7_16 from '../../../content/g6u7/images/6.7.16.json';
import img6_7_19 from '../../../content/g6u7/images/6.7.19.json';
import img6_7_18 from '../../../content/g6u7/images/6.7.18.json';
import img6_7_17 from '../../../content/g6u7/images/6.7.17.json';
import img6_8_2 from '../../../content/g6u8/images/6.8.2.json';
import img6_8_3 from '../../../content/g6u8/images/6.8.3.json';
import img6_8_4 from '../../../content/g6u8/images/6.8.4.json';
import img6_8_5 from '../../../content/g6u8/images/6.8.5.json';
import img6_8_6 from '../../../content/g6u8/images/6.8.6.json';
import img6_8_7 from '../../../content/g6u8/images/6.8.7.json';
import img6_8_8 from '../../../content/g6u8/images/6.8.8.json';
import img6_8_9 from '../../../content/g6u8/images/6.8.9.json';
import img6_8_10 from '../../../content/g6u8/images/6.8.10.json';
import img6_8_11 from '../../../content/g6u8/images/6.8.11.json';
import img7_6_1 from '../../../content/g7u6/images/7.6.1.json';
import img6_8_12 from '../../../content/g6u8/images/6.8.12.json';
import img6_8_13 from '../../../content/g6u8/images/6.8.13.json';
import img6_8_14 from '../../../content/g6u8/images/6.8.14.json';
import img6_8_15 from '../../../content/g6u8/images/6.8.15.json';
import img6_8_17 from '../../../content/g6u8/images/6.8.17.json';
import img6_8_16 from '../../../content/g6u8/images/6.8.16.json';
import img6_8_18 from '../../../content/g6u8/images/6.8.18.json';
import img7_6_3 from '../../../content/g7u6/images/7.6.3.json';
import img7_6_4 from '../../../content/g7u6/images/7.6.4.json';
import img7_6_5 from '../../../content/g7u6/images/7.6.5.json';
import img7_6_2 from '../../../content/g7u6/images/7.6.2.json';
import img7_8_1 from '../../../content/g7u8/images/7.8.1.json';
import img7_6_6 from '../../../content/g7u6/images/7.6.6.json';
import img7_6_8 from '../../../content/g7u6/images/7.6.8.json';
import img7_6_7 from '../../../content/g7u6/images/7.6.7.json';
import img7_7_1 from '../../../content/g7u7/images/7.7.1.json';
import img7_6_10 from '../../../content/g7u6/images/7.6.10.json';
import img7_6_9 from '../../../content/g7u6/images/7.6.9.json';
import img7_8_3 from '../../../content/g7u8/images/7.8.3.json';
import img7_6_12 from '../../../content/g7u6/images/7.6.12.json';
import img7_6_11 from '../../../content/g7u6/images/7.6.11.json';
import img7_8_4 from '../../../content/g7u8/images/7.8.4.json';
import img7_8_2 from '../../../content/g7u8/images/7.8.2.json';
import img7_7_3 from '../../../content/g7u7/images/7.7.3.json';
import img7_6_13 from '../../../content/g7u6/images/7.6.13.json';
import img7_6_14 from '../../../content/g7u6/images/7.6.14.json';
import img7_7_2 from '../../../content/g7u7/images/7.7.2.json';
import img7_7_4 from '../../../content/g7u7/images/7.7.4.json';
import img7_6_15 from '../../../content/g7u6/images/7.6.15.json';
import img7_8_5 from '../../../content/g7u8/images/7.8.5.json';
import img7_6_16 from '../../../content/g7u6/images/7.6.16.json';
import img7_8_6 from '../../../content/g7u8/images/7.8.6.json';
import img7_6_18 from '../../../content/g7u6/images/7.6.18.json';
import img7_6_17 from '../../../content/g7u6/images/7.6.17.json';
import img7_6_19 from '../../../content/g7u6/images/7.6.19.json';
import img7_7_6 from '../../../content/g7u7/images/7.7.6.json';
import img7_7_5 from '../../../content/g7u7/images/7.7.5.json';
import img7_8_7 from '../../../content/g7u8/images/7.8.7.json';
import img7_6_20 from '../../../content/g7u6/images/7.6.20.json';
import img7_6_22 from '../../../content/g7u6/images/7.6.22.json';
import img7_6_23 from '../../../content/g7u6/images/7.6.23.json';
import img7_6_21 from '../../../content/g7u6/images/7.6.21.json';
import img7_7_9 from '../../../content/g7u7/images/7.7.9.json';
import img7_7_8 from '../../../content/g7u7/images/7.7.8.json';
import img7_8_10 from '../../../content/g7u8/images/7.8.10.json';
import img7_8_8 from '../../../content/g7u8/images/7.8.8.json';
import img7_7_7 from '../../../content/g7u7/images/7.7.7.json';
import img7_8_9 from '../../../content/g7u8/images/7.8.9.json';
import img7_7_10 from '../../../content/g7u7/images/7.7.10.json';
import img7_8_11 from '../../../content/g7u8/images/7.8.11.json';
import img7_7_11 from '../../../content/g7u7/images/7.7.11.json';
import img7_8_12 from '../../../content/g7u8/images/7.8.12.json';
import img7_8_14 from '../../../content/g7u8/images/7.8.14.json';
import img7_7_13 from '../../../content/g7u7/images/7.7.13.json';
import img7_7_12 from '../../../content/g7u7/images/7.7.12.json';
import img7_8_13 from '../../../content/g7u8/images/7.8.13.json';
import img7_7_14 from '../../../content/g7u7/images/7.7.14.json';
import img7_8_15 from '../../../content/g7u8/images/7.8.15.json';
import img7_7_15 from '../../../content/g7u7/images/7.7.15.json';
import img7_7_16 from '../../../content/g7u7/images/7.7.16.json';
import img7_8_16 from '../../../content/g7u8/images/7.8.16.json';
import img7_8_17 from '../../../content/g7u8/images/7.8.17.json';
import img7_7_17 from '../../../content/g7u7/images/7.7.17.json';
import img7_8_18 from '../../../content/g7u8/images/7.8.18.json';
import img7_8_20 from '../../../content/g7u8/images/7.8.20.json';
import img7_8_19 from '../../../content/g7u8/images/7.8.19.json';

const IMAGES: Record<string, Record<string, string>> = {
  '6.3.1': img1,
  '6.3.2': img2,
  '6.3.3': img3,
  '6.3.4': img4,
  '6.3.5': img5,
  '6.3.6': img6,
  '6.3.7': img7,
  '6.3.8': img8,
  '6.3.9': img9,
  '6.3.10': img10,
  '6.3.11': img11,
  '6.3.12': img12,
  '6.3.13': img13,
  '6.3.14': img14,
  '6.3.15': img15,
  '6.3.16': img16,
  '6.3.17': img17,
  '6.5.1': img6_5_1,
  '6.5.3': img6_5_3,
  '6.5.4': img6_5_4,
  '6.5.6': img6_5_6,
  '6.5.7': img6_5_7,
  '6.5.2': img6_5_2,
  '6.5.5': img6_5_5,
  '6.5.10': img6_5_10,
  '6.5.11': img6_5_11,
  '6.5.8': img6_5_8,
  '6.5.9': img6_5_9,
  '6.5.14': img6_5_14,
  '6.5.12': img6_5_12,
  '6.5.13': img6_5_13,
  '6.5.15': img6_5_15,
  '6.6.7': img6_6_7,
  '6.6.1': img6_6_1,
  '6.6.2': img6_6_2,
  '6.6.3': img6_6_3,
  '6.6.4': img6_6_4,
  '6.6.5': img6_6_5,
  '6.6.6': img6_6_6,
  '6.6.8': img6_6_8,
  '6.6.9': img6_6_9,
  '6.6.10': img6_6_10,
  '6.6.12': img6_6_12,
  '6.6.17': img6_6_17,
  '6.6.11': img6_6_11,
  '6.6.14': img6_6_14,
  '6.6.19': img6_6_19,
  '6.6.15': img6_6_15,
  '6.6.13': img6_6_13,
  '6.6.16': img6_6_16,
  '6.6.18': img6_6_18,
  '6.7.1': img6_7_1,
  '6.7.2': img6_7_2,
  '6.7.3': img6_7_3,
  '6.7.5': img6_7_5,
  '6.7.6': img6_7_6,
  '6.7.4': img6_7_4,
  '6.7.7': img6_7_7,
  '6.7.8': img6_7_8,
  '6.7.9': img6_7_9,
  '6.8.1': img6_8_1,
  '6.7.10': img6_7_10,
  '6.7.12': img6_7_12,
  '6.7.11': img6_7_11,
  '6.7.15': img6_7_15,
  '6.7.13': img6_7_13,
  '6.7.14': img6_7_14,
  '6.7.16': img6_7_16,
  '6.7.19': img6_7_19,
  '6.7.18': img6_7_18,
  '6.7.17': img6_7_17,
  '6.8.2': img6_8_2,
  '6.8.3': img6_8_3,
  '6.8.4': img6_8_4,
  '6.8.5': img6_8_5,
  '6.8.6': img6_8_6,
  '6.8.7': img6_8_7,
  '6.8.8': img6_8_8,
  '6.8.9': img6_8_9,
  '6.8.10': img6_8_10,
  '6.8.11': img6_8_11,
  '7.6.1': img7_6_1,
  '6.8.12': img6_8_12,
  '6.8.13': img6_8_13,
  '6.8.14': img6_8_14,
  '6.8.15': img6_8_15,
  '6.8.17': img6_8_17,
  '6.8.16': img6_8_16,
  '6.8.18': img6_8_18,
  '7.6.3': img7_6_3,
  '7.6.4': img7_6_4,
  '7.6.5': img7_6_5,
  '7.6.2': img7_6_2,
  '7.8.1': img7_8_1,
  '7.6.6': img7_6_6,
  '7.6.8': img7_6_8,
  '7.6.7': img7_6_7,
  '7.7.1': img7_7_1,
  '7.6.10': img7_6_10,
  '7.6.9': img7_6_9,
  '7.8.3': img7_8_3,
  '7.6.12': img7_6_12,
  '7.6.11': img7_6_11,
  '7.8.4': img7_8_4,
  '7.8.2': img7_8_2,
  '7.7.3': img7_7_3,
  '7.6.13': img7_6_13,
  '7.6.14': img7_6_14,
  '7.7.2': img7_7_2,
  '7.7.4': img7_7_4,
  '7.6.15': img7_6_15,
  '7.8.5': img7_8_5,
  '7.6.16': img7_6_16,
  '7.8.6': img7_8_6,
  '7.6.18': img7_6_18,
  '7.6.17': img7_6_17,
  '7.6.19': img7_6_19,
  '7.7.6': img7_7_6,
  '7.7.5': img7_7_5,
  '7.8.7': img7_8_7,
  '7.6.20': img7_6_20,
  '7.6.22': img7_6_22,
  '7.6.23': img7_6_23,
  '7.6.21': img7_6_21,
  '7.7.9': img7_7_9,
  '7.7.8': img7_7_8,
  '7.8.10': img7_8_10,
  '7.8.8': img7_8_8,
  '7.7.7': img7_7_7,
  '7.8.9': img7_8_9,
  '7.7.10': img7_7_10,
  '7.8.11': img7_8_11,
  '7.7.11': img7_7_11,
  '7.8.12': img7_8_12,
  '7.8.14': img7_8_14,
  '7.7.13': img7_7_13,
  '7.7.12': img7_7_12,
  '7.8.13': img7_8_13,
  '7.7.14': img7_7_14,
  '7.8.15': img7_8_15,
  '7.7.15': img7_7_15,
  '7.7.16': img7_7_16,
  '7.8.16': img7_8_16,
  '7.8.17': img7_8_17,
  '7.7.17': img7_7_17,
  '7.8.18': img7_8_18,
  '7.8.20': img7_8_20,
  '7.8.19': img7_8_19,
};

export const UNIT = unitJson as unknown as Unit;

/** Every unit in the app, by code ("6.3"). Unit 3 stays the default where none is named. */
export const UNITS: Record<string, Unit> = {
  '6.3': UNIT,
  '6.5': unit65Json as unknown as Unit, '6.6': unit66Json as unknown as Unit, '6.7': unit67Json as unknown as Unit, '6.8': unit68Json as unknown as Unit, '7.6': unit76Json as unknown as Unit, '7.7': unit77Json as unknown as Unit, '7.8': unit78Json as unknown as Unit,
};
/** The unit a lesson code ("6.5.4") belongs to. */
export const unitCodeOf = (code: string) => code.split('.').slice(0, 2).join('.');
export const getUnit = (code: string | null | undefined): Unit => (code && UNITS[code]) || UNIT;
export const ROUTINES = (routinesJson as unknown as { routines: Routine[] }).routines;

const IM: Record<string, ImLesson> = {
  '6.3.1': im1 as unknown as ImLesson,
  '6.3.2': im2 as unknown as ImLesson,
  '6.3.3': im3 as unknown as ImLesson,
  '6.3.4': im4 as unknown as ImLesson,
  '6.3.5': im5 as unknown as ImLesson,
  '6.3.6': im6 as unknown as ImLesson,
  '6.3.7': im7 as unknown as ImLesson,
  '6.3.8': im8 as unknown as ImLesson,
  '6.3.9': im9 as unknown as ImLesson,
  '6.3.10': im10 as unknown as ImLesson,
  '6.3.11': im11 as unknown as ImLesson,
  '6.3.12': im12 as unknown as ImLesson,
  '6.3.13': im13 as unknown as ImLesson,
  '6.3.14': im14 as unknown as ImLesson,
  '6.3.15': im15 as unknown as ImLesson,
  '6.3.16': im16 as unknown as ImLesson,
  '6.3.17': im17 as unknown as ImLesson,
  '6.5.1': im6_5_1 as unknown as ImLesson,
  '6.5.3': im6_5_3 as unknown as ImLesson,
  '6.5.4': im6_5_4 as unknown as ImLesson,
  '6.5.6': im6_5_6 as unknown as ImLesson,
  '6.5.7': im6_5_7 as unknown as ImLesson,
  '6.5.2': im6_5_2 as unknown as ImLesson,
  '6.5.5': im6_5_5 as unknown as ImLesson,
  '6.5.10': im6_5_10 as unknown as ImLesson,
  '6.5.11': im6_5_11 as unknown as ImLesson,
  '6.5.8': im6_5_8 as unknown as ImLesson,
  '6.5.9': im6_5_9 as unknown as ImLesson,
  '6.5.14': im6_5_14 as unknown as ImLesson,
  '6.5.12': im6_5_12 as unknown as ImLesson,
  '6.5.13': im6_5_13 as unknown as ImLesson,
  '6.5.15': im6_5_15 as unknown as ImLesson,
  '6.6.7': im6_6_7 as unknown as ImLesson,
  '6.6.1': im6_6_1 as unknown as ImLesson,
  '6.6.2': im6_6_2 as unknown as ImLesson,
  '6.6.3': im6_6_3 as unknown as ImLesson,
  '6.6.4': im6_6_4 as unknown as ImLesson,
  '6.6.5': im6_6_5 as unknown as ImLesson,
  '6.6.6': im6_6_6 as unknown as ImLesson,
  '6.6.8': im6_6_8 as unknown as ImLesson,
  '6.6.9': im6_6_9 as unknown as ImLesson,
  '6.6.10': im6_6_10 as unknown as ImLesson,
  '6.6.12': im6_6_12 as unknown as ImLesson,
  '6.6.17': im6_6_17 as unknown as ImLesson,
  '6.6.11': im6_6_11 as unknown as ImLesson,
  '6.6.14': im6_6_14 as unknown as ImLesson,
  '6.6.19': im6_6_19 as unknown as ImLesson,
  '6.6.15': im6_6_15 as unknown as ImLesson,
  '6.6.13': im6_6_13 as unknown as ImLesson,
  '6.6.16': im6_6_16 as unknown as ImLesson,
  '6.6.18': im6_6_18 as unknown as ImLesson,
  '6.7.1': im6_7_1 as unknown as ImLesson,
  '6.7.2': im6_7_2 as unknown as ImLesson,
  '6.7.3': im6_7_3 as unknown as ImLesson,
  '6.7.5': im6_7_5 as unknown as ImLesson,
  '6.7.6': im6_7_6 as unknown as ImLesson,
  '6.7.4': im6_7_4 as unknown as ImLesson,
  '6.7.7': im6_7_7 as unknown as ImLesson,
  '6.7.8': im6_7_8 as unknown as ImLesson,
  '6.7.9': im6_7_9 as unknown as ImLesson,
  '6.8.1': im6_8_1 as unknown as ImLesson,
  '6.7.10': im6_7_10 as unknown as ImLesson,
  '6.7.12': im6_7_12 as unknown as ImLesson,
  '6.7.11': im6_7_11 as unknown as ImLesson,
  '6.7.15': im6_7_15 as unknown as ImLesson,
  '6.7.13': im6_7_13 as unknown as ImLesson,
  '6.7.14': im6_7_14 as unknown as ImLesson,
  '6.7.16': im6_7_16 as unknown as ImLesson,
  '6.7.19': im6_7_19 as unknown as ImLesson,
  '6.7.18': im6_7_18 as unknown as ImLesson,
  '6.7.17': im6_7_17 as unknown as ImLesson,
  '6.8.2': im6_8_2 as unknown as ImLesson,
  '6.8.3': im6_8_3 as unknown as ImLesson,
  '6.8.4': im6_8_4 as unknown as ImLesson,
  '6.8.5': im6_8_5 as unknown as ImLesson,
  '6.8.6': im6_8_6 as unknown as ImLesson,
  '6.8.7': im6_8_7 as unknown as ImLesson,
  '6.8.8': im6_8_8 as unknown as ImLesson,
  '6.8.9': im6_8_9 as unknown as ImLesson,
  '6.8.10': im6_8_10 as unknown as ImLesson,
  '6.8.11': im6_8_11 as unknown as ImLesson,
  '7.6.1': im7_6_1 as unknown as ImLesson,
  '6.8.12': im6_8_12 as unknown as ImLesson,
  '6.8.13': im6_8_13 as unknown as ImLesson,
  '6.8.14': im6_8_14 as unknown as ImLesson,
  '6.8.15': im6_8_15 as unknown as ImLesson,
  '6.8.17': im6_8_17 as unknown as ImLesson,
  '6.8.16': im6_8_16 as unknown as ImLesson,
  '6.8.18': im6_8_18 as unknown as ImLesson,
  '7.6.3': im7_6_3 as unknown as ImLesson,
  '7.6.4': im7_6_4 as unknown as ImLesson,
  '7.6.5': im7_6_5 as unknown as ImLesson,
  '7.6.2': im7_6_2 as unknown as ImLesson,
  '7.8.1': im7_8_1 as unknown as ImLesson,
  '7.6.6': im7_6_6 as unknown as ImLesson,
  '7.6.8': im7_6_8 as unknown as ImLesson,
  '7.6.7': im7_6_7 as unknown as ImLesson,
  '7.7.1': im7_7_1 as unknown as ImLesson,
  '7.6.10': im7_6_10 as unknown as ImLesson,
  '7.6.9': im7_6_9 as unknown as ImLesson,
  '7.8.3': im7_8_3 as unknown as ImLesson,
  '7.6.12': im7_6_12 as unknown as ImLesson,
  '7.6.11': im7_6_11 as unknown as ImLesson,
  '7.8.4': im7_8_4 as unknown as ImLesson,
  '7.8.2': im7_8_2 as unknown as ImLesson,
  '7.7.3': im7_7_3 as unknown as ImLesson,
  '7.6.13': im7_6_13 as unknown as ImLesson,
  '7.6.14': im7_6_14 as unknown as ImLesson,
  '7.7.2': im7_7_2 as unknown as ImLesson,
  '7.7.4': im7_7_4 as unknown as ImLesson,
  '7.6.15': im7_6_15 as unknown as ImLesson,
  '7.8.5': im7_8_5 as unknown as ImLesson,
  '7.6.16': im7_6_16 as unknown as ImLesson,
  '7.8.6': im7_8_6 as unknown as ImLesson,
  '7.6.18': im7_6_18 as unknown as ImLesson,
  '7.6.17': im7_6_17 as unknown as ImLesson,
  '7.6.19': im7_6_19 as unknown as ImLesson,
  '7.7.6': im7_7_6 as unknown as ImLesson,
  '7.7.5': im7_7_5 as unknown as ImLesson,
  '7.8.7': im7_8_7 as unknown as ImLesson,
  '7.6.20': im7_6_20 as unknown as ImLesson,
  '7.6.22': im7_6_22 as unknown as ImLesson,
  '7.6.23': im7_6_23 as unknown as ImLesson,
  '7.6.21': im7_6_21 as unknown as ImLesson,
  '7.7.9': im7_7_9 as unknown as ImLesson,
  '7.7.8': im7_7_8 as unknown as ImLesson,
  '7.8.10': im7_8_10 as unknown as ImLesson,
  '7.8.8': im7_8_8 as unknown as ImLesson,
  '7.7.7': im7_7_7 as unknown as ImLesson,
  '7.8.9': im7_8_9 as unknown as ImLesson,
  '7.7.10': im7_7_10 as unknown as ImLesson,
  '7.8.11': im7_8_11 as unknown as ImLesson,
  '7.7.11': im7_7_11 as unknown as ImLesson,
  '7.8.12': im7_8_12 as unknown as ImLesson,
  '7.8.14': im7_8_14 as unknown as ImLesson,
  '7.7.13': im7_7_13 as unknown as ImLesson,
  '7.7.12': im7_7_12 as unknown as ImLesson,
  '7.8.13': im7_8_13 as unknown as ImLesson,
  '7.7.14': im7_7_14 as unknown as ImLesson,
  '7.8.15': im7_8_15 as unknown as ImLesson,
  '7.7.15': im7_7_15 as unknown as ImLesson,
  '7.7.16': im7_7_16 as unknown as ImLesson,
  '7.8.16': im7_8_16 as unknown as ImLesson,
  '7.8.17': im7_8_17 as unknown as ImLesson,
  '7.7.17': im7_7_17 as unknown as ImLesson,
  '7.8.18': im7_8_18 as unknown as ImLesson,
  '7.8.20': im7_8_20 as unknown as ImLesson,
  '7.8.19': im7_8_19 as unknown as ImLesson,
};

// IM writes some titles with TeX ("A New Way to Interpret $a$ over $b$"). Titles show as
// plain text everywhere in the app, so make them plain once, here.
for (const l of Object.values(IM)) {
  l.title = plainMath(l.title);
  for (const a of l.activities) a.title = plainMath(a.title);
  if (l.coolDown.title) l.coolDown.title = plainMath(l.coolDown.title);
}
const PREMO: Record<string, PremoLesson> = {
  '6.3.1': premo1 as unknown as PremoLesson,
  '6.3.2': premo2 as unknown as PremoLesson,
  '6.3.3': premo3 as unknown as PremoLesson,
  '6.3.4': premo4 as unknown as PremoLesson,
  '6.3.5': premo5 as unknown as PremoLesson,
  '6.3.6': premo6 as unknown as PremoLesson,
  '6.3.7': premo7 as unknown as PremoLesson,
  '6.3.8': premo8 as unknown as PremoLesson,
  '6.3.9': premo9 as unknown as PremoLesson,
  '6.3.10': premo10 as unknown as PremoLesson,
  '6.3.11': premo11 as unknown as PremoLesson,
  '6.3.12': premo12 as unknown as PremoLesson,
  '6.3.13': premo13 as unknown as PremoLesson,
  '6.3.14': premo14 as unknown as PremoLesson,
  '6.3.15': premo15 as unknown as PremoLesson,
  '6.3.16': premo16 as unknown as PremoLesson,
  '6.3.17': premo17 as unknown as PremoLesson,
  '6.5.1': premo6_5_1 as unknown as PremoLesson,
  '6.5.3': premo6_5_3 as unknown as PremoLesson,
  '6.5.4': premo6_5_4 as unknown as PremoLesson,
  '6.5.6': premo6_5_6 as unknown as PremoLesson,
  '6.5.7': premo6_5_7 as unknown as PremoLesson,
  '6.5.2': premo6_5_2 as unknown as PremoLesson,
  '6.5.5': premo6_5_5 as unknown as PremoLesson,
  '6.5.10': premo6_5_10 as unknown as PremoLesson,
  '6.5.11': premo6_5_11 as unknown as PremoLesson,
  '6.5.8': premo6_5_8 as unknown as PremoLesson,
  '6.5.9': premo6_5_9 as unknown as PremoLesson,
  '6.5.14': premo6_5_14 as unknown as PremoLesson,
  '6.5.12': premo6_5_12 as unknown as PremoLesson,
  '6.5.13': premo6_5_13 as unknown as PremoLesson,
  '6.5.15': premo6_5_15 as unknown as PremoLesson,
  '6.6.7': premo6_6_7 as unknown as PremoLesson,
  '6.6.1': premo6_6_1 as unknown as PremoLesson,
  '6.6.2': premo6_6_2 as unknown as PremoLesson,
  '6.6.3': premo6_6_3 as unknown as PremoLesson,
  '6.6.4': premo6_6_4 as unknown as PremoLesson,
  '6.6.5': premo6_6_5 as unknown as PremoLesson,
  '6.6.6': premo6_6_6 as unknown as PremoLesson,
  '6.6.8': premo6_6_8 as unknown as PremoLesson,
  '6.6.9': premo6_6_9 as unknown as PremoLesson,
  '6.6.10': premo6_6_10 as unknown as PremoLesson,
  '6.6.12': premo6_6_12 as unknown as PremoLesson,
  '6.6.17': premo6_6_17 as unknown as PremoLesson,
  '6.6.11': premo6_6_11 as unknown as PremoLesson,
  '6.6.14': premo6_6_14 as unknown as PremoLesson,
  '6.6.19': premo6_6_19 as unknown as PremoLesson,
  '6.6.15': premo6_6_15 as unknown as PremoLesson,
  '6.6.13': premo6_6_13 as unknown as PremoLesson,
  '6.6.16': premo6_6_16 as unknown as PremoLesson,
  '6.6.18': premo6_6_18 as unknown as PremoLesson,
  '6.7.1': premo6_7_1 as unknown as PremoLesson,
  '6.7.2': premo6_7_2 as unknown as PremoLesson,
  '6.7.3': premo6_7_3 as unknown as PremoLesson,
  '6.7.5': premo6_7_5 as unknown as PremoLesson,
  '6.7.6': premo6_7_6 as unknown as PremoLesson,
  '6.7.4': premo6_7_4 as unknown as PremoLesson,
  '6.7.7': premo6_7_7 as unknown as PremoLesson,
  '6.7.8': premo6_7_8 as unknown as PremoLesson,
  '6.7.9': premo6_7_9 as unknown as PremoLesson,
  '6.8.1': premo6_8_1 as unknown as PremoLesson,
  '6.7.10': premo6_7_10 as unknown as PremoLesson,
  '6.7.12': premo6_7_12 as unknown as PremoLesson,
  '6.7.11': premo6_7_11 as unknown as PremoLesson,
  '6.7.15': premo6_7_15 as unknown as PremoLesson,
  '6.7.13': premo6_7_13 as unknown as PremoLesson,
  '6.7.14': premo6_7_14 as unknown as PremoLesson,
  '6.7.16': premo6_7_16 as unknown as PremoLesson,
  '6.7.19': premo6_7_19 as unknown as PremoLesson,
  '6.7.18': premo6_7_18 as unknown as PremoLesson,
  '6.7.17': premo6_7_17 as unknown as PremoLesson,
  '6.8.2': premo6_8_2 as unknown as PremoLesson,
  '6.8.3': premo6_8_3 as unknown as PremoLesson,
  '6.8.4': premo6_8_4 as unknown as PremoLesson,
  '6.8.5': premo6_8_5 as unknown as PremoLesson,
  '6.8.6': premo6_8_6 as unknown as PremoLesson,
  '6.8.7': premo6_8_7 as unknown as PremoLesson,
  '6.8.8': premo6_8_8 as unknown as PremoLesson,
  '6.8.9': premo6_8_9 as unknown as PremoLesson,
  '6.8.10': premo6_8_10 as unknown as PremoLesson,
  '6.8.11': premo6_8_11 as unknown as PremoLesson,
  '7.6.1': premo7_6_1 as unknown as PremoLesson,
  '6.8.12': premo6_8_12 as unknown as PremoLesson,
  '6.8.13': premo6_8_13 as unknown as PremoLesson,
  '6.8.14': premo6_8_14 as unknown as PremoLesson,
  '6.8.15': premo6_8_15 as unknown as PremoLesson,
  '6.8.17': premo6_8_17 as unknown as PremoLesson,
  '6.8.16': premo6_8_16 as unknown as PremoLesson,
  '6.8.18': premo6_8_18 as unknown as PremoLesson,
  '7.6.3': premo7_6_3 as unknown as PremoLesson,
  '7.6.4': premo7_6_4 as unknown as PremoLesson,
  '7.6.5': premo7_6_5 as unknown as PremoLesson,
  '7.6.2': premo7_6_2 as unknown as PremoLesson,
  '7.8.1': premo7_8_1 as unknown as PremoLesson,
  '7.6.6': premo7_6_6 as unknown as PremoLesson,
  '7.6.8': premo7_6_8 as unknown as PremoLesson,
  '7.6.7': premo7_6_7 as unknown as PremoLesson,
  '7.7.1': premo7_7_1 as unknown as PremoLesson,
  '7.6.10': premo7_6_10 as unknown as PremoLesson,
  '7.6.9': premo7_6_9 as unknown as PremoLesson,
  '7.8.3': premo7_8_3 as unknown as PremoLesson,
  '7.6.12': premo7_6_12 as unknown as PremoLesson,
  '7.6.11': premo7_6_11 as unknown as PremoLesson,
  '7.8.4': premo7_8_4 as unknown as PremoLesson,
  '7.8.2': premo7_8_2 as unknown as PremoLesson,
  '7.7.3': premo7_7_3 as unknown as PremoLesson,
  '7.6.13': premo7_6_13 as unknown as PremoLesson,
  '7.6.14': premo7_6_14 as unknown as PremoLesson,
  '7.7.2': premo7_7_2 as unknown as PremoLesson,
  '7.7.4': premo7_7_4 as unknown as PremoLesson,
  '7.6.15': premo7_6_15 as unknown as PremoLesson,
  '7.8.5': premo7_8_5 as unknown as PremoLesson,
  '7.6.16': premo7_6_16 as unknown as PremoLesson,
  '7.8.6': premo7_8_6 as unknown as PremoLesson,
  '7.6.18': premo7_6_18 as unknown as PremoLesson,
  '7.6.17': premo7_6_17 as unknown as PremoLesson,
  '7.6.19': premo7_6_19 as unknown as PremoLesson,
  '7.7.6': premo7_7_6 as unknown as PremoLesson,
  '7.7.5': premo7_7_5 as unknown as PremoLesson,
  '7.8.7': premo7_8_7 as unknown as PremoLesson,
  '7.6.20': premo7_6_20 as unknown as PremoLesson,
  '7.6.22': premo7_6_22 as unknown as PremoLesson,
  '7.6.23': premo7_6_23 as unknown as PremoLesson,
  '7.6.21': premo7_6_21 as unknown as PremoLesson,
  '7.7.9': premo7_7_9 as unknown as PremoLesson,
  '7.7.8': premo7_7_8 as unknown as PremoLesson,
  '7.8.10': premo7_8_10 as unknown as PremoLesson,
  '7.8.8': premo7_8_8 as unknown as PremoLesson,
  '7.7.7': premo7_7_7 as unknown as PremoLesson,
  '7.8.9': premo7_8_9 as unknown as PremoLesson,
  '7.7.10': premo7_7_10 as unknown as PremoLesson,
  '7.8.11': premo7_8_11 as unknown as PremoLesson,
  '7.7.11': premo7_7_11 as unknown as PremoLesson,
  '7.8.12': premo7_8_12 as unknown as PremoLesson,
  '7.8.14': premo7_8_14 as unknown as PremoLesson,
  '7.7.13': premo7_7_13 as unknown as PremoLesson,
  '7.7.12': premo7_7_12 as unknown as PremoLesson,
  '7.8.13': premo7_8_13 as unknown as PremoLesson,
  '7.7.14': premo7_7_14 as unknown as PremoLesson,
  '7.8.15': premo7_8_15 as unknown as PremoLesson,
  '7.7.15': premo7_7_15 as unknown as PremoLesson,
  '7.7.16': premo7_7_16 as unknown as PremoLesson,
  '7.8.16': premo7_8_16 as unknown as PremoLesson,
  '7.8.17': premo7_8_17 as unknown as PremoLesson,
  '7.7.17': premo7_7_17 as unknown as PremoLesson,
  '7.8.18': premo7_8_18 as unknown as PremoLesson,
  '7.8.20': premo7_8_20 as unknown as PremoLesson,
  '7.8.19': premo7_8_19 as unknown as PremoLesson,
};

/** Lessons with both layers, in unit order. */
export const BUILT = Object.values(UNITS).flatMap((u) => u.built.filter((c) => IM[c] && PREMO[c]));

export function getLesson(code: string): U3Lesson | null {
  return IM[code] && PREMO[code] ? { schemaVersion: 1, im: IM[code], premo: PREMO[code], images: IMAGES[code] } : null;
}
