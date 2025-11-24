import { Database } from './database.js'
import { randomUUID } from 'node:crypto'
import { buildRoutePath } from './utils/build-route-path.js'

const database = new Database()

export const routes = [
  {
    method: 'GET',
    path: buildRoutePath('/tasks'),
    hadler: (req, res) => {
      const { search } = req.query

      const tasks = database.select('tasks', 
        search ? {
          title: search,
          description: search
        } : null
      )

      return res.end(JSON.stringify(tasks))
    }
  },
  {
    method: 'POST',
    path: buildRoutePath('/tasks'),
    hadler: (req, res) => {
      try{
        const { title, description } = req.body
    
        const task = {
          id: randomUUID(),
          title,
          description,
          completed_at: null,
          created_at: new Date(),
          updated_at: null
        }

        database.insert('tasks', task)

        return res.writeHead(201).end()
      } catch (err) {
        return res.writeHead(400).end(JSON.stringify({ message: 'Invalid request body' }))
      }
    }
  },
  {
    method: 'PUT',
    path: buildRoutePath('/tasks/:id'),
    hadler: (req, res) => {
      const { id } = req.params

      const task = database.selectById('tasks', id)

      if (!task) {
        return res.writeHead(404).end(JSON.stringify({ message: 'Task not found' }))
      }

      database.update('tasks', id, { ...req.body, updated_at: new Date() })

      return res.writeHead(204).end()
    },
  },
  {
    method: 'DELETE',
    path: buildRoutePath('/tasks/:id'),
    hadler: (req, res) => {
      const { id } = req.params

      const task = database.selectById('tasks', id)

      if (!task) {
        return res.writeHead(404).end(JSON.stringify({ message: 'Task not found' }))
      }

      database.delete('tasks', id)

      return res.writeHead(204).end()
    }
  },
  {
    method: 'PATCH',
    path: buildRoutePath('/tasks/:id/complete'),
    hadler: (req, res) => {
      const { id } = req.params

      const task = database.selectById('tasks', id)

      if (!task) {
        return res.writeHead(404).end(JSON.stringify({ message: 'Task not found' }))
      }

      const completedAt = task.completed_at ? null : new Date()
      database.update('tasks', id, { completed_at: completedAt, updated_at: new Date() })

      return res.writeHead(204).end()
    }
  }
]
