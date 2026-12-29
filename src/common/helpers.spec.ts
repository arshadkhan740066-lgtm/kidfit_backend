import 'reflect-metadata';
import { buildCsv, csvEscape, roundMoney, toMoneyString } from './helpers';

describe('KidFit helpers', () => {
  it('rounds money cleanly without float drift', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
    expect(roundMoney(199.995)).toBe(200);
    expect(toMoneyString(1234.5)).toBe('1234.50');
  });

  it('escapes CSV values properly', () => {
    expect(csvEscape('hello, world')).toBe('"hello, world"');
    expect(csvEscape('He said "hi"')).toBe('"He said ""hi"""');
    const csv = buildCsv(['Name', 'Note'], [['KidFit', 'A, B']]);
    expect(csv).toBe('Name,Note\r\nKidFit,"A, B"');
  });
});
