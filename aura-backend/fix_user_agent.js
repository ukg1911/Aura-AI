const { registerAgent } = require('./src/services/registry');
const { updateUser, getUserById } = require('./src/services/storage');
const axios = require('axios');

const USER_ID = '3c1f2adf-7f92-443f-ad71-6bccccc63321';

async function fixUserAgent() {
    try {
        console.log(`Fetching user ${USER_ID}...`);
        const user = await getUserById(USER_ID);

        if (!user) {
            console.error('User not found!');
            return;
        }

        console.log('Current User:', user);

        console.log('Deleting existing agent to force update...');
        try {
            // Try to delete the agent first
            // We need the ID. We know it's the one in user.agentId
            await axios.delete('http://localhost:3000/api/v1/registry-entry/', {
                headers: { 'token': 'F93A7D1C5E82B4F9D2A6C4E1F87B9A33' },
                data: { id: user.agentId }
            });
            console.log('Deleted agent:', user.agentId);
        } catch (delErr) {
            console.log('Delete failed (maybe not found):', delErr.message);
        }

        console.log('Registering new agent with correct vkey...');
        // The registerAgent function now uses the correct default vkey
        const registryResponse = await registerAgent({
            name: user.name, // Use original name
            interests: user.interests
        });

        if (registryResponse && registryResponse.data && registryResponse.data.entries) {
            const entry = registryResponse.data.entries[0];
            console.log('FULL ENTRY:', JSON.stringify(entry, null, 2));
            const newAgentId = entry.agentIdentifier;

            console.log('!!! NEW AGENT ID:', newAgentId);

            if (newAgentId === user.agentId) {
                console.log('!!! WARNING: Agent ID did not change!');
            } else {
                console.log('!!! SUCCESS: Agent ID changed!');
                await updateUser(USER_ID, { agentId: newAgentId });
            }
            process.exit(0);
        } else {
            console.error('Failed to register agent:', registryResponse);
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

fixUserAgent();
