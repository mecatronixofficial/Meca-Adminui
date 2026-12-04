import {describe,test,expect} from 'bun:test';
import {csvCell} from '../../src/lib/csv.ts';
import {validate} from '../../src/components/ui/fields.ts';
describe('CSV export and password byte limits',()=>{
 test.each(['=1+1','+formula@example.com','@command','-1+2'])('exports formula-like %s as text',value=>expect(csvCell(value)).toBe("'"+value));
 test('quotes delimiters and embedded quotes',()=>expect(csvCell('one,"two"')).toBe('"one,""two"""'));
 test('quotes carriage returns',()=>expect(csvCell('one\rtwo')).toBe('"one\rtwo"'));
 test('does not alter a normal email',()=>expect(csvCell('person@example.com')).toBe('person@example.com'));
 test('rejects passwords beyond bcrypt\'s UTF-8 byte capacity',()=>expect(validate([{name:'password',label:'Password',type:'password'}],{password:'😀'.repeat(19)})).not.toBeNull());
 test('accepts passwords at the byte limit',()=>expect(validate([{name:'password',label:'Password',type:'password'}],{password:'x'.repeat(72)})).toBeNull());
});
