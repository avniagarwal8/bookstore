# online-bookstore-website

Browse books, search and filter them, and manage a shopping cart.

## Features
- Book cards with title, author, category and price (covers are drawn with CSS, no image files)
- Search by title or author, filter by category, sort by title or price
- Add to cart, change quantities, remove items, empty the cart
- Live cart total and item count; cart is saved in the browser
- "No results" message with a one-click reset

## Customize
Edit the `books` array in `books.js`. Each book is an object:
```js
{ id: 15, title: 'Book title', author: 'Author name', category: 'Fiction', price: 299 }
```
`id` must be unique. New categories appear in the filter automatically (add a hue for them in `HUES` in `script.js` if you want a custom cover colour).

## Run locally
Open `index.html` in a browser.

## Deploy on Amazon S3
1. S3 > Create bucket (unique name). Untick "Block all public access" and acknowledge.
2. Upload `index.html`, `style.css`, `books.js`, `script.js`.
3. Properties > Static website hosting > Enable, index document: `index.html`.
4. Permissions > Bucket policy (replace BUCKET_NAME):
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicRead",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::BUCKET_NAME/*"
  }]
}
```
5. Open the bucket website endpoint.

## Advanced: EC2 and RDS
1. RDS tables: `books(id, title, author, category, price, stock)`, `orders(id, created_at, total)`, `order_items(order_id, book_id, qty, price)`.
2. EC2 backend: `GET /books?search=&category=` returns the catalogue, `POST /orders` accepts `[{ id, qty }]`. **Recalculate the total on the server from database prices.**
3. In `script.js`, replace the `books` array with a `fetch('/books')` call, and call `POST /orders` in the checkout handler.
4. Enable CORS, serve the API over HTTPS (CloudFront in front of S3), and keep RDS in a private subnet reachable only from the EC2 security group.
