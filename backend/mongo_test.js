require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);


const mongoose = require("mongoose");


async function test() {
    try {
        console.log("Connecting to MongoDB...");

       await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 30000,
    heartbeatFrequencyMS: 5000
});

        console.log("CONNECTED SUCCESSFULLY");
        console.log("Database:", mongoose.connection.name);

        await mongoose.disconnect();
        process.exit(0);

    } catch (error) {
    console.error("\nMAIN ERROR:", error.message);

    if (error.reason?.servers) {
        console.log("\nINDIVIDUAL SERVER ERRORS:");

        for (const [address, server] of error.reason.servers) {
            console.log("\nServer:", address);
            console.log("Status:", server.type);
            console.log("Error:", server.error?.message || "No specific error");
        }
    }

    process.exit(1);
}
}

test();