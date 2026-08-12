const express = require("express");
const app = express(); 
const cors = require("cors");

app.use(cors({ origin: "http://localhost:5173" }));

app.get("/", (request, response) => {
  response.send({sentence: "lol"});
});

users = [] 
for (let i = 1; i <= 1000; i++) {
  users.push({
    userId: `${i}`,
    userName: `User${i}`,
    userEmail: `User${i}@gmail.com`,
  })
}

app.get("/api/users", (request, response) => {
  const cursor = Number(request.query.cursor) || 0;
  const limit = Number(request.query.limit) || 10;
  // console.log(Math.min(limit, users.length))
  const endIndex = Math.min(cursor + limit, users.length);
  const slicedUsers = users.slice(cursor, endIndex); 
  // response.send(slicedUsers);
  const nextCursor = endIndex < users.length ? endIndex : null;
  response.json({
    users: slicedUsers,
    nextCursor: nextCursor,
    hasMore: nextCursor !== null,
  });
}); 

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`App is listerning on http://localhost${PORT}`);
});
