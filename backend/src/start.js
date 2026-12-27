export async function startServer({ app, connect, port }) {
  await connect()
  let server
  await new Promise((resolve) => {
    server = app.listen(port, () => {
      console.log(`Server is running on port ${port}`)
      resolve()
    })
  })
  return server
}
