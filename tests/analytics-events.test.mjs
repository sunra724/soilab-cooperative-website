import assert from 'node:assert/strict'
import test from 'node:test'
import { linkInteraction } from '../lib/analytics-events.ts'

const base='https://www.soilabcoop.kr'
test('lab links keep case and story metrics separate and omit all query values', () => {
  const query = '?utm_campaign=lab_referral&utm_content=home_services&other=private-example'
  const click = path => linkInteraction('https://lab.soilabcoop.kr'+path+query,base,'main')
  assert.deepEqual(click('/'), {name:'lab_referral_click',params:{placement:'main'}})
  assert.equal(click('/cases/goyang-smartcity').name,'select_content')
  assert.equal(click('/stream/resident-test').name,'select_content')
  assert.equal(linkInteraction('https://lab.soilabcoop.kr.fake/'+query,base,'main'),null)
})
test('the policy radar link tracks its placement without forwarding URL parameters',()=>{
  const dest='https://radar.soilabcoop.kr'
  assert.deepEqual(linkInteraction(dest+'/?utm_source=site&email=private',base,'main'),
    {name:'policy_radar_click',params:{placement:'main'}})
  for (const url of [dest+'/insights',dest+'.example.org/',dest.replace('https:', 'http:')]) {
    assert.equal(linkInteraction(url,base,'main'),null)
  }
})
test('contact metrics distinguish intent without copying phone, email or private query data',()=>{
  assert.deepEqual(linkInteraction('tel:053-941-9003',base,'footer'),{name:'contact_click',params:{placement:'footer',contact_method:'phone'}})
  const event=linkInteraction('mailto:person@example.com?body=private-message',base,'main')
  assert.equal(event.params.contact_method,'email')
  assert.ok(!JSON.stringify(event).includes('person@example.com'))
  assert.ok(!JSON.stringify(event).includes('private-message'))
  assert.equal(linkInteraction('/contact?email=private@example.com',base,'main').name,'contact_open')
})
test('case clicks are restricted to the official domain and a public slug',()=>{
  const event=linkInteraction('https://lab.soilabcoop.kr/cases/goyang-smartcity?email=private@example.com',base,'main')
  assert.equal(event.params.item_id,'goyang-smartcity')
  assert.ok(!JSON.stringify(event).includes('private@example.com'))
  assert.equal(linkInteraction('https://lab.soilabcoop.kr.unrelated.example/cases/goyang-smartcity',base,'main'),null)
  assert.equal(linkInteraction('javascript:alert(1)',base,'main'),null)
  assert.equal(linkInteraction('https://unrelated.example/contact',base,'main'),null)
  assert.equal(linkInteraction('https://lab.soilabcoop.kr/cases/private@example.com',base,'main'),null)
})

test('research story clicks record only public path and source',()=>{
  const event=linkInteraction('https://care.soilabcoop.kr/series/care-stories/3?email=private@example.com',base,'main')
  assert.equal(event.name,'select_content')
  assert.equal(event.params.content_type,'research_story')
  assert.equal(event.params.source,'care')
  assert.equal(event.params.item_id,'/series/care-stories/3')
  assert.ok(!JSON.stringify(event).includes('private@example.com'))
  assert.equal(linkInteraction('https://care.soilabcoop.kr.unrelated.example/series/care-stories/3',base,'main'),null)
})
