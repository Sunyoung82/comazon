import express from 'express';
import { Category, PrismaClient } from '@prisma/client';
import { assert } from 'superstruct';
import { CreateProduct, CreateUser, PatchProduct, PatchUser } from './structs.js';

const app = express();
app.use(express.json());

const prisma = new PrismaClient();

// users
app.post('/users', async (req, res) => {
  assert(req.body, CreateUser);
  const { userPreference, ...userFields } = req.body;
  const user = await prisma.user.create({
    data: {
      ...userFields,
      userPreference: {
        create: userPreference,
      },
    },
    include: {
      userPreference: true,
    },
  });
  res.status(201).send(user);
});

app.get('/users', async (req, res) => {
  const { offset = 0, limit = 0, order = 'newest' } = req.query;
  let orderBy;

  switch (order) {
    case 'oldest':
      orderBy = { createdAt: 'asc' };
      break;
    case 'newest':
      orderBy = { createdAt: 'desc' };
      break;
    default:
      orderBy = { createdAt: 'desc' };
  }

  const users = await prisma.user.findMany({
    orderBy,
    skip: parseInt(offset),
    take: parseInt(limit),
  });
  res.send(users);
});

app.get('/users/:id', async (req, res) => {
  const id = req.params.id;
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (user) {
    res.send(user);
  } else {
    res.status(404).send({ message: 'Cannot find given id' });
  }
});

app.patch('/users/:id', async (req, res) => {
  // 아래코드는 이 코드와 같다. const id = req.params.id;
  const { id } = req.params;
  const data = req.body;
  assert(data, PatchUser);
  const user = await prisma.user.update({
    where: { id },
    data,
  });
  res.send(user);
});

app.delete('/users/:id', async (req, res) => {
  const { id } = req.params;
  const user = await prisma.user.delete({
    where: { id },
  });
  res.send(user);
});

// product

// 1. 상품 전체 조회

// app.get('/products', async (req, res) => {
//   const products = await prisma.product.findMany();
//   res.send(products);
// });

app.get('/products', async (req, res) => {
  const { offset = 0, limit = 0, order = 'newest', category } = req.query;
  let orderBy;
  switch (order) {
    case 'priceLowest':
      orderBy = { price: 'asc' };
      break;
    case 'priceHighest':
      orderBy = { price: 'desx' };
      break;
    case 'oldest':
      orderBy = { createdAt: 'asc' };
      break;
    case 'newest':
      orderBy = { createdAt: 'desc' };
      break;
    default:
      orderBy = { createdAt: 'desc' };
  }
  const where = category ? { category } : {};
  const products = await prisma.product.findMany({
    where,
    orderBy,
    skip: parseInt(offset),
    take: parseInt(limit),
  });
  res.send(products);
});

// 2. id를 입력하여 해당 상품 조회
app.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  const product = await prisma.product.findUnique({
    where: { id },
  });
  res.send(product);
});

// // 2. id를 입력하여 해당 상품 조회 (try, catch문 활용)
// app.get('/products/:id', async (req, res) => {
//   const { id } = req.params;

//   try {
//     const product = await prisma.product.findUnique({
//       where: { id },
//     });
//     if (product) {
//       res.send(product);
//     } else {
//       res.status(404).send({ message: '상품을 찾을 수 없습니다.' });
//     }
//   } catch (error) {
//     res.status(500).send({ message: '상품을 조회하는 중 오류가 발생했습니다.' });
//   }
// });

// 3. 상품 추가
app.post('/products', async (req, res) => {
  const data = req.body;
  assert(data, CreateProduct);
  const product = await prisma.product.create({
    data,
  });
  res.status(201).send(product);
});

// 4. id를 입력하여 해당하는 상품 수정
app.patch('/products/:id', async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  assert(data, PatchProduct);
  const product = await prisma.product.update({
    where: { id },
    data,
  });
  res.send(product);
});

// 5. id를 입력하여 해당하는 상품 삭제
app.delete('/products/:id', async (req, res) => {
  const { id } = req.params;
  const product = await prisma.product.delete({
    where: { id },
  });
  res.send(product);
});

// // 5. id를 입력하여 해당하는 상품 삭제 (try, catch문 활용)
// app.delete('/products/:id', async (req, res) => {
//   const { id } = req.params;
//   try {
//     const product = await prisma.product.delete({
//       where: { id },
//     });
//     res.status(200).send(product);
//   } catch (err) {
//     res.status(500).send({ message: '삭제 중 오류 발생' });
//   }
// });

app.listen(process.env.PORT || 3000, () => console.log(`Server stated`));
