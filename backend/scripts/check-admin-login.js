#!/usr/bin/env node

async function main() {
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@fourierschool.com',
        password: 'Admin123!'
      })
    });

    const data = await response.json().catch(() => null);
    console.log('status:', response.status);
    console.log('ok:', response.ok);
    console.log('success:', data?.success);
    console.log('role:', data?.data?.user?.role || 'n/a');
    console.log('error:', data?.error || 'none');
  } catch (error) {
    console.error('request failed:', error.message);
    process.exit(1);
  }
}

main();
