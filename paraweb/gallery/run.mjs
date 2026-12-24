import { collect, survey, resolution, robustness } from './batch.mjs';
import { experiments, windows } from './families.js';

const [group, start = '0', stride = '1'] = process.argv.slice(2);
const groups = { survey, resolution, experiments, windows, robustness };
if (!Object.hasOwn(groups, group)) throw Error('Expected survey, resolution, experiments, windows or robustness');
await collect(groups[group](), Number(start), Number(stride));
