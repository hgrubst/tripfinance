import { Request, ResponseToolkit } from "@hapi/hapi";
import { request } from "http";
import { Category, } from "../model/category";

export async function list(request: Request, h: ResponseToolkit) {
    const categories = await Category.find({});

    return categories
}

export async function create(request: Request, h: ResponseToolkit) {

    const req = request.payload as { name: string }

    const category = new Category({
        name: req.name
    })

    category.save();

    return category;
}

export async function update(request: Request, h: ResponseToolkit) {

    const req = request.payload as { name: string }

    const category = (await Category.findById(request.params.id))!!;
    category.name = req.name

    category.save();

    return category;
}