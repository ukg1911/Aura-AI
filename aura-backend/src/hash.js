const crypto = require("crypto");

function createInputHash(amount, buyingWallet, sellingWallet, agentIdentifier) {
    const raw = `${amount}|${buyingWallet}|${sellingWallet}|${agentIdentifier}|${Date.now()}`;
    return crypto.createHash("sha256").update(raw).digest("hex");
}

console.log(
    createInputHash(
        "5000000",
        "addr_test1qpucklryyqrjjjtnj2dwg954rcrydmknupk8dj6padzh8033a03tvrnu7pdys0dxfgj58z35k9jpshcgt48x0f9n3pasptf8zp",
        "addr_test1qzgafw778dz4vfhs9ysf968qy4zvudlh2fyyuv5eh3trlkz24xelz4enfhl0c56sjurygfcxkvnvmzyrvqz08zc94xtq7hluze",
        "7e8bdaf2b2b919a3a4b94002cafb50086c0c845fe535d07a77ab7f775fd5fc0d2e20e211b5ed432c9fcde239c4c53aa408ced48999bd4d7c978b69cb"
    )
);
