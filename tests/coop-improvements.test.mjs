import assert from 'node:assert/strict'
import test from 'node:test'
import { isPublicSite, inquiryEvent, inquiryFailure, linkInteraction } from '../lib/analytics-events.ts'
import { newsDescription } from '../lib/news.ts'

const home = 'https://www.soilabcoop.kr'
test('GA runs only for the canonical production origin', () => {
  assert.equal(isPublicSite(home, 'production'), true)
  assert.equal(isPublicSite(home, 'development'), false)
  for (const origin of ['https://preview.vercel.app', 'http://127.0.0.1:3351', 'http://localhost:3000',
    'https://lab.soilabcoop.kr', 'https://www.soilabcoop.kr.example.org', 'http://www.soilabcoop.kr']) {
    assert.equal(isPublicSite(origin, 'production'), false)
  }
})

test('project context, form contents and receipt do not enter custom metrics', () => {
  assert.deepEqual(linkInteraction('/contact?project=2#inquiry', home, 'main'),
    {name:'contact_open',params:{placement:'main'}})
  assert.deepEqual(inquiryEvent('start'), {name:'inquiry_start',params:{form_name:'business_inquiry'}})
  assert.deepEqual(inquiryEvent('success'), {name:'generate_lead',params:{form_name:'business_inquiry'}})
  for (const [code, kind] of [[400,'rejected'],[429,'rate_limit'],[502,'delivery'],[503,'unavailable'],[500,'unexpected_response'],[200,'unexpected_response']]) {
    assert.deepEqual(inquiryEvent(inquiryFailure(code)), {name:'inquiry_error',params:{form_name:'business_inquiry', error_type:kind}})
  }
  for (const kind of ['timeout','validation','network']) assert.equal(inquiryEvent(kind).name, 'inquiry_error')
})

const press = {id:'other',kind:'announcement',title:'보도 제목',category:'지역신문',description:'',markdown:''}
test('five previously empty press summaries have individual descriptions', () => {
  const articles = [
    ['3c3d121e-4e47-8013-87d5-d67953f75c4a', '한일 리빙랩'],
    ['33dd121e4e4781759886fa0cce810371','대학리빙랩'],
    ['33dd121e4e4781dfb8f9ca79a63aae7d','기억보듬길'],
    ['33dd121e4e4781bbb33eedac651c0b7d','대구혁신포럼'],
    ['33dd121e4e4781b1b7cdcbf5b00fb9bb','혁신 쉬운 도시']
  ]
  for (const [id, keyword] of articles) assert.ok(newsDescription({...press,id}).includes(keyword))
})
test('prefer editorial summaries, then readable article text, with a safe fallback for links', () => {
  assert.equal(newsDescription({...press,description:'  새 요약  ',markdown:'기존 내용'}),'새 요약')
  assert.equal(newsDescription({...press,description:' ',markdown:'### [기사](https://example.org) **본문**'}),'기사 본문')
  assert.match(newsDescription({...press,markdown:'![그림](https://example.org)'}),/지역신문.*보도 제목/)
  assert.equal(Array.from(newsDescription({...press,description:'가'.repeat(159)+'🌱둘'})).length,160)
})
