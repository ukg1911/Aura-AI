const axios = require('axios');

const executeAgent = async (adData) => {
    try {
        console.log('Calling AI Agent:', process.env.AGENT_WEBHOOK_URL);
        const response = await axios.post(process.env.AGENT_WEBHOOK_URL, adData);
        return response.data;
    } catch (error) {
        console.error('AI Agent Error:', error.response ? error.response.data : error.message);
        // Fallback for demo if agent is offline
        return {
            output: `[MOCK AGENT OUTPUT] Processed ad: ${adData.title}. Safe content generated.`
        };
    }
};

module.exports = {
    executeAgent
};
