import * as orders from './orders.service.js'

export const create = async (req, res) => res.status(201).json(await orders.createOrder(req.validated.body, req.user?.id))
export const mine = async (req, res) => res.json(await orders.listMine(req.user.id))
export const list = async (req, res) => res.json(await orders.listAll(req.validated.query))
export const get = async (req, res) => res.json(await orders.getForUser(req.validated.params.id, req.user))
export const update = async (req, res) => res.json(await orders.updateStatus(req.validated.params.id, req.validated.body))
