const assert = require('assert');

// Simple test runner
console.log('Running MikroTik service tests...\n');

const MikroTikService = require('../services/mikrotik');
const mtService = new MikroTikService('192.168.88.1', 'admin', 'password');
let passed = 0;
let failed = 0;

const runTest = async (name, fn) => {
    try {
        await fn();
        passed++;
        console.log(`✓ ${name}`);
    } catch (error) {
        failed++;
        console.log(`✗ ${name}: ${error.message}`);
    }
};

(async () => {
    await runTest('Connect to MikroTik', async () => {
        const result = await mtService.connect();
        if (!result.success) throw new Error('Connection failed');
    });

    await runTest('Create PPPoE secret', async () => {
        const result = await mtService.createPPPoESecret('test', 'pass');
        if (!result.success) throw new Error('Create failed');
    });

    await runTest('Update PPPoE secret', async () => {
        const result = await mtService.updatePPPoESecret('test', 'newpass');
        if (!result.success) throw new Error('Update failed');
    });

    await runTest('Enable PPPoE secret', async () => {
        const result = await mtService.enablePPPoESecret('test');
        if (!result.success) throw new Error('Enable failed');
    });

    await runTest('Disable PPPoE secret', async () => {
        const result = await mtService.disablePPPoESecret('test');
        if (!result.success) throw new Error('Disable failed');
    });

    await runTest('Delete PPPoE secret', async () => {
        const result = await mtService.deletePPPoESecret('test');
        if (!result.success) throw new Error('Delete failed');
    });

    await runTest('Get active connections', async () => {
        const result = await mtService.getActiveConnections();
        if (!result.success) throw new Error('Get connections failed');
    });

    await runTest('Disconnect user', async () => {
        const result = await mtService.disconnectUser('test');
        if (!result.success) throw new Error('Disconnect failed');
    });

    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed > 0 ? 1 : 0);
})();
