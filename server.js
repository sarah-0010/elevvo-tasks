const { error, timeStamp } = require('console');
const http = require('http');

const server = http.createServer((req, res) => {

    res.setHeader('Content-Type','application/json');

    if(req.method === 'GET' && req.url === '/'){
        res.statusCode = 200;
        res.end(JSON.stringify({
            message: "Welcome to my server! This is task-1"
        }));
    }

    else if(req.method = 'GET' && req.url ==='/api/users'){
        const users = [
            {id: 1, name: "Sarah", role: "Developer"},
            {id: 2, name: "Kayan", role: "Developer"}
        ];

        res.statusCode = 200;
        res.end(JSON.stringify(users));
    }

    else if(req.method = 'GET' && req.url === '/api/health'){
        res.statusCode = 200;

        const health = {
            uptime: process.uptime(),
            platform: process.platform,
            timeStamp: new Date().toISOString()
        };

        res.end(JSON.stringify(health));
    }

    else{
        res.statusCode = 400;
        res.end(JSON.stringify({error: " ERROR: 404! Route not found"}));
    }
});

server.listen(3000, () => {
    console.log('Server is running on port 3000');
});