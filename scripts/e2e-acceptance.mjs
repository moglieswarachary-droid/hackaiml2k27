import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const BASE = 'http://127.0.0.1:4000';

async function waitForHealth() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Server did not become healthy in time.');
}

async function req(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (opts.body && typeof opts.body === 'string' && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.arrayBuffer();
  return { status: res.status, ok: res.ok, data, headers: res.headers };
}

async function runTests() {
  const serverProc = spawn('node', ['dist/index.js'], {
    cwd: 'server',
    stdio: 'pipe',
  });

  try {
    await waitForHealth();
    console.log('✓ Server healthy');

    // Get tracks
    const trk = await req('/api/public/tracks');
    assert.equal(trk.status, 200);
    const trackId = trk.data.tracks[0].id;
    assert.ok(trk.data.tracks.length >= 12, 'Expected 12 tracks');

    const ts = Date.now();
    // TEST 1: Individual registration & unique participant ID after verification + approval
    const indivEmail = `solo_${ts}@example.com`;
    const indivReg = await req('/api/registrations/register', {
      method: 'POST',
      body: JSON.stringify({
        registrationType: 'INDIVIDUAL',
        fullName: 'Aarav Kumar',
        email: indivEmail,
        password: 'Password123!',
        mobile: '9876543210',
        collegeName: 'Kuppam Engineering College',
        department: 'CSE (AI & ML)',
        academicYear: '3rd Year',
        city: 'Kuppam',
        state: 'Andhra Pradesh',
        trackId,
      }),
    });
    assert.equal(indivReg.status, 201, `Indiv reg failed: ${JSON.stringify(indivReg.data)}`);
    const indivToken = indivReg.data.token;
    const indivVerifyToken = indivReg.data.verifyUrl.split('token=')[1];

    // Verify email
    const ver1 = await req('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token: indivVerifyToken }),
    });
    assert.equal(ver1.status, 200);

    // RBAC negative check: participant cannot access admin metrics
    const rbacCheck = await req('/api/admin/metrics', {
      headers: { Authorization: `Bearer ${indivToken}` },
    });
    assert.equal(rbacCheck.status, 403, 'Participant must be blocked from admin API');

    // Login as Super Admin
    const adminLogin = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@kec-hackathon.local', password: 'KEC@Admin2026!' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    // Find & approve individual registration
    const regsList = await req(`/api/admin/registrations?q=${encodeURIComponent(indivEmail)}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(regsList.status, 200);
    const indivRegId = regsList.data.registrations[0].id;

    const app1 = await req(`/api/admin/registrations/${indivRegId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(app1.status, 200);
    assert.ok(app1.data.participantCode.includes('-P-'), 'Unique Participant ID generated');
    console.log('✓ TEST 1 PASSED: Individual registration & unique Participant ID:', app1.data.participantCode);

    // TEST 2, 3, 4: Team registration, member ID cards, and Team Pass
    const teamEmail = `leader_${ts}@example.com`;
    const teamReg = await req('/api/registrations/register', {
      method: 'POST',
      body: JSON.stringify({
        registrationType: 'TEAM',
        fullName: 'Priya Sharma',
        email: teamEmail,
        password: 'Password123!',
        mobile: '9876543211',
        collegeName: 'Kuppam Engineering College',
        department: 'CSE (AI & ML)',
        academicYear: '4th Year',
        city: 'Kuppam',
        state: 'Andhra Pradesh',
        trackId,
        teamName: `NeuralSquad_${ts}`,
        members: [
          {
            fullName: 'Rohan Verma',
            email: `member_${ts}@example.com`,
            mobile: '9876543212',
            collegeName: 'Kuppam Engineering College',
            department: 'CSE (AI & ML)',
            academicYear: '4th Year',
            city: 'Kuppam',
            state: 'Andhra Pradesh',
          },
        ],
      }),
    });
    assert.equal(teamReg.status, 201);
    const leaderToken = teamReg.data.token;
    const teamVerifyToken = teamReg.data.verifyUrl.split('token=')[1];
    await req('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token: teamVerifyToken }),
    });

    const teamRegsList = await req(`/api/admin/registrations?q=${encodeURIComponent(teamEmail)}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const teamRegId = teamRegsList.data.registrations[0].id;
    const app2 = await req(`/api/admin/registrations/${teamRegId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(app2.status, 200);
    assert.ok(app2.data.teamCode.includes('-T-'), 'Team ID generated');
    assert.ok(app2.data.teamPassNumber.includes('-PASS-'), 'Team Pass generated');
    console.log('✓ TEST 2, 3, 4 PASSED: Team ID & Team Pass:', app2.data.teamCode, app2.data.teamPassNumber);

    // TEST 5 & 7: Participant ID card + PDF download + Public QR verification (no private data)
    const myCards = await req('/api/id-cards/my', {
      headers: { Authorization: `Bearer ${leaderToken}` },
    });
    assert.equal(myCards.status, 200);
    const cardId = myCards.data.individualCard.id;
    const qrToken = myCards.data.individualCard.verificationToken.token;

    const qrRes = await req(`/api/verify/${qrToken}`);
    assert.equal(qrRes.status, 200);
    assert.equal(qrRes.data.valid, true);
    assert.equal(qrRes.data.email, undefined, 'Public QR verification must not leak email');
    assert.equal(qrRes.data.mobile, undefined, 'Public QR verification must not leak mobile');
    console.log('✓ TEST 5 PASSED: Public QR verification works & hides private fields');

    const pdfRes = await req(`/api/id-cards/${cardId}/pdf`, {
      headers: { Authorization: `Bearer ${leaderToken}` },
    });
    assert.equal(pdfRes.status, 200);
    assert.ok(pdfRes.data.byteLength > 1000, 'PDF buffer must be non-empty');
    console.log('✓ TEST 7 PASSED: Individual ID card PDF downloaded:', pdfRes.data.byteLength, 'bytes');

    // TEST 6: Invalid & Revoked IDs are rejected
    const invalidQr = await req('/api/verify/nonexistent-token-1234567890');
    assert.equal(invalidQr.status, 404);

    // Revoke individual card of Aarav and verify rejection
    const cardsSearch = await req(`/api/admin/id-cards?q=${encodeURIComponent(app1.data.participantCode)}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const soloCard = cardsSearch.data.cards[0];
    await req(`/api/admin/id-cards/${soloCard.id}/revoke`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ reason: 'Test revocation' }),
    });
    const revokedQr = await req(`/api/verify/${soloCard.verificationToken.token}`);
    assert.equal(revokedQr.status, 403);
    console.log('✓ TEST 6 PASSED: Invalid and revoked IDs rejected');

    // TEST 8 & 9: Admin search & Bulk PDF generation
    const searchRes = await req('/api/admin/participants?q=Priya', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.ok(searchRes.data.participants.length >= 1);
    const bulkPdf = await req('/api/id-cards/bulk/pdf', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(bulkPdf.status, 200);
    assert.ok(bulkPdf.data.byteLength > 1000);
    console.log('✓ TEST 8 & 9 PASSED: Admin search & Bulk PDF:', bulkPdf.data.byteLength, 'bytes');

    // TEST 10 & 11: Authorized Check-In & Duplicate Check-In prevention
    const staffLogin = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'checkin@kec-hackathon.local', password: 'KEC@Admin2026!' }),
    });
    const staffToken = staffLogin.data.token;
    const scan1 = await req('/api/checkin/scan', {
      method: 'POST',
      headers: { Authorization: `Bearer ${staffToken}` },
      body: JSON.stringify({ qrToken, method: 'QR_SCAN' }),
    });
    assert.equal(scan1.status, 201);
    const scan2 = await req('/api/checkin/scan', {
      method: 'POST',
      headers: { Authorization: `Bearer ${staffToken}` },
      body: JSON.stringify({ qrToken, method: 'QR_SCAN' }),
    });
    assert.equal(scan2.status, 409);
    console.log('✓ TEST 10 & 11 PASSED: Check-in succeeded & duplicate prevented');

    // TEST 12: Project Submission
    const subRes = await req('/api/participant/submission', {
      method: 'POST',
      headers: { Authorization: `Bearer ${leaderToken}` },
      body: JSON.stringify({
        title: 'Neural Edge Triage AI',
        abstract: 'Edge-deployed multimodal triage assistant for rural clinics.',
        solutionDesc: 'Uses quantized transformer + vision pipeline with offline sync.',
        trackId,
        technologies: ['PyTorch', 'React', 'TypeScript'],
        githubUrl: 'https://github.com/example/neural-triage',
        isFinal: true,
      }),
    });
    assert.equal(subRes.status, 200);
    const submissionId = subRes.data.submission.id;
    console.log('✓ TEST 12 PASSED: Project submitted:', submissionId);

    // TEST 13: Judge assignment & evaluation
    const judgesRes = await req('/api/admin/judges', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const judgeId = judgesRes.data.judges[0].id;
    const teamsRes = await req(`/api/admin/teams?q=${encodeURIComponent(app2.data.teamCode)}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const teamDbId = teamsRes.data.teams[0].id;

    await req('/api/admin/judges/assign', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ judgeId, teamId: teamDbId }),
    });

    const judgeLogin = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'judge@kec-hackathon.local', password: 'KEC@Admin2026!' }),
    });
    const judgeToken = judgeLogin.data.token;
    const evalRes = await req('/api/judging/evaluate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${judgeToken}` },
      body: JSON.stringify({
        submissionId,
        innovationScore: 18,
        technicalScore: 22,
        relevanceScore: 14,
        creativityScore: 13,
        impactScore: 14,
        presentationScore: 9,
        feedback: 'Strong architecture and clear demo.',
        isFinalized: true,
      }),
    });
    assert.equal(evalRes.status, 200);
    assert.equal(evalRes.data.evaluation.totalScore, 90);
    console.log('✓ TEST 13 PASSED: Judge evaluated project (Score: 90/100)');

    // TEST 14: Admin publishes winner & announcement
    await req(`/api/admin/submissions/${submissionId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'WINNER' }),
    });
    await req('/api/admin/config', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ winnersPublished: true }),
    });
    await req('/api/admin/announcements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Results Published',
        content: 'Official hackathon winners are now live.',
        priority: 'IMPORTANT',
      }),
    });
    const winnersPub = await req('/api/public/winners');
    assert.equal(winnersPub.data.published, true);
    assert.ok(winnersPub.data.winners.length >= 1);
    console.log('✓ TEST 14 PASSED: Admin published winners & announcement');

    console.log('\nALL ACCEPTANCE TESTS PASSED SUCCESSFULLY!');
  } finally {
    serverProc.kill();
  }
}

runTests().catch((err) => {
  console.error('ACCEPTANCE TEST FAILED:', err);
  process.exit(1);
});
