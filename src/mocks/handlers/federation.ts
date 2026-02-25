import { http, HttpResponse, delay } from 'msw'
import {
  initMockData,
  mockMembers,
  mockVotes,
  mockBlocks,
} from '../data/federation'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

initMockData()

// ─── Federation Handlers ───────────────────────────────────────────────────

export const federationHandlers = [
  http.get(`${BASE_URL}/federation`, async () => {
    await delay(300)
    initMockData()

    const members = Array.from(mockMembers.values())
    const onlineMembers = members.filter(m => m.status === 'ONLINE').length
    const totalMembers = members.length
    const onlineRatio = onlineMembers / totalMembers

    let consensusStatus: 'NORMAL' | 'DEGRADED' | 'CRITICAL'
    if (onlineRatio >= 0.67) {
      consensusStatus = 'NORMAL'
    } else if (onlineRatio >= 0.5) {
      consensusStatus = 'DEGRADED'
    } else {
      consensusStatus = 'CRITICAL'
    }

    const pendingVotes = Array.from(mockVotes.values()).filter(v => v.status === 'VOTING').length

    const payload = {
      totalMembers,
      onlineMembers,
      consensusStatus,
      latestBlock: Math.max(...members.map(m => m.currentBlock)),
      latestBlockTime: new Date().toISOString(),
      pendingVotes,
    }

    return HttpResponse.json({ data: payload })
  }),

  http.get(`${BASE_URL}/federation/members`, async () => {
    await delay(400)
    initMockData()

    const members = Array.from(mockMembers.values()).sort((a, b) =>
      b.votingPower - a.votingPower
    )

    return HttpResponse.json({ data: members })
  }),

  http.get(`${BASE_URL}/federation/members/:did`, async ({ params }) => {
    await delay(300)
    initMockData()

    const did = decodeURIComponent(params.did as string)
    const member = mockMembers.get(did)

    if (!member) {
      return HttpResponse.json(
        { code: 'MEMBER_NOT_FOUND', message: '联盟成员不存在' },
        { status: 404 }
      )
    }

    return HttpResponse.json({ data: member })
  }),

  http.get(`${BASE_URL}/federation/members/:did/blocks`, async ({ params }) => {
    await delay(300)
    initMockData()

    const did = decodeURIComponent(params.did as string)
    const blocks = mockBlocks.get(did) || []

    return HttpResponse.json({ data: blocks })
  }),

  http.get(`${BASE_URL}/federation/members/:did/votes`, async ({ params }) => {
    await delay(300)
    initMockData()

    const did = decodeURIComponent(params.did as string)
    const votes = Array.from(mockVotes.values())
      .filter(v => v.votes.some(vote => vote.voter === did))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return HttpResponse.json({ data: votes })
  }),

  http.get(`${BASE_URL}/federation/votes`, async ({ request }) => {
    await delay(400)
    initMockData()

    const url = new URL(request.url)
    const status = url.searchParams.get('status') as 'VOTING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | undefined

    let votes = Array.from(mockVotes.values())
    if (status) {
      votes = votes.filter(v => v.status === status)
    }
    votes.sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    return HttpResponse.json({ data: votes })
  }),

  http.get(`${BASE_URL}/federation/votes/:id`, async ({ params }) => {
    await delay(300)
    initMockData()

    const id = params.id as string
    const vote = mockVotes.get(id)

    if (!vote) {
      return HttpResponse.json(
        { code: 'VOTE_NOT_FOUND', message: '投票不存在' },
        { status: 404 }
      )
    }

    return HttpResponse.json({ data: vote })
  }),

  http.post(`${BASE_URL}/federation/votes/:id/cast`, async ({ params, request }) => {
    await delay(1000)
    initMockData()

    const id = params.id as string
    const vote = mockVotes.get(id)

    if (!vote) {
      return HttpResponse.json(
        { code: 'VOTE_NOT_FOUND', message: '投票不存在' },
        { status: 404 }
      )
    }

    if (vote.status !== 'VOTING') {
      return HttpResponse.json(
        { code: 'VOTE_CLOSED', message: '投票已结束' },
        { status: 400 }
      )
    }

    const body = (await request.json()) as { approve: boolean; comment?: string }

    // Check if already voted (using placeholder for current user)
    const existingVote = vote.votes.find(v => v.voter === 'did:natp:main:current')
    if (existingVote) {
      return HttpResponse.json(
        { code: 'ALREADY_VOTED', message: '您已投票' },
        { status: 400 }
      )
    }

    // Add vote
    vote.votes.push({
      voter: 'did:natp:main:current',
      voterName: '当前用户',
      approve: body.approve,
      comment: body.comment,
      votedAt: new Date().toISOString(),
    })

    // Update approval count
    vote.currentApprovals = vote.votes.filter(v => v.approve).length

    // Check threshold
    let thresholdReached = false
    if (vote.currentApprovals >= vote.requiredApprovals) {
      vote.status = 'APPROVED'
      thresholdReached = true
    } else {
      const totalMembers = mockMembers.size
      if (vote.votes.length >= totalMembers && vote.currentApprovals < vote.requiredApprovals) {
        vote.status = 'REJECTED'
      }
    }

    return HttpResponse.json({ data: { thresholdReached } })
  }),
]
