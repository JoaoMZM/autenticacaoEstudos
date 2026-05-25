import e, { json } from "express";
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const app = e();
const SERVER_PORT = process.env.SERVER_PORT;

app.use(e.json());

const users = [
]

const posts = [
    {
        name: "João",
        title: "post1"
    },
    {
        name: "João",
        title: "post2"
    }
];

app.get('/users', (req, res) => {
    return res.json(users);
});

app.get('/posts', authenticateToken, (req, res) => {
    return res.json(posts.filter(post => post.name === req.user.name));
});

app.post('/login', (req, res) => {
    // Autenticar usuário

    const username = req.body.username;
    const user = { name: username }
    const acessToken = jwt.sign(user, process.env.ACESS_TOKEN_SECRET);
    res.json({acessToken: acessToken})

})

app.post('/users', async (req, res) => {

    try {
        const salt = await bcrypt.genSalt();
        const passwordHash = await bcrypt.hash(req.body.password, salt);
        console.log(salt);
        console.log(passwordHash);
        const user = { user: req.body.name, password: passwordHash };
        users.push(user);

        return res.status(201).send();
    } catch (error) {
        console.error(error)
        return res.status(400).send();

    }
})

app.post('/users/login', async (req, res) => {
    const user = users.find(user => user.name = req.body.name);
    console.log(user);
    if (user == null) {
        return res.status(404).send("User not found");
    }

    try {
        if (await bcrypt.compare(req.body.password, user.password)) {
            res.send("success")
        } else {
            res.send("Not allowed")
        };
    } catch (error) {
        return res.status(400).send();
    }
})

//middleware para autenticação de token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);
    
    jwt.verify(token, process.env.ACESS_TOKEN_SECRET, (err, user) => {
        if (err) return res.sendStatus(403)
        req.user = user;
        next()
    })
}

app.listen(SERVER_PORT, () => {
    console.log("Servidor rodando em: http://loclahost:" + SERVER_PORT);
});