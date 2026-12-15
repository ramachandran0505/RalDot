import {test} from 'node:test'
import assert from 'node:assert/strict'
import {strToU8,zipSync} from 'fflate'
import {officePreview} from '../shared/officePreview.js'

const file=(entries)=>zipSync(Object.fromEntries(
 Object.entries(entries).map(([name,xml])=>[name,strToU8(xml)])
)).buffer

test('Word and PowerPoint show document text in order',()=>{
 const word=file({'word/document.xml':'<w:p><w:r><w:t>A &amp; B</w:t></w:r></w:p>'})
 assert.equal(officePreview(word,'docx'),'A & B')
 const slide=label=>'<a:p><a:r><a:t>'+label+'</a:t></a:r></a:p>'
 const deck=file({'ppt/slides/slide10.xml':slide('Last'),'ppt/slides/slide2.xml':slide('First')})
 assert.equal(officePreview(deck,'pptx'),'Slide 1\nFirst\n\nSlide 2\nLast')
})

test('Excel shows shared strings, inline text, and numeric values',()=>{
 const workbook=file({
  'xl/sharedStrings.xml':'<sst><si><t>Total</t></si></sst>',
  'xl/worksheets/sheet1.xml':'<sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1"><v>12</v></c><c r="C1" t="inlineStr"><is><t>Paid</t></is></c></row></sheetData>',
 })
 assert.equal(officePreview(workbook,'xlsx'),'Sheet 1\nTotal  │  12  │  Paid')
})
