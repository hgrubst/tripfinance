import { Request, ResponseToolkit } from "@hapi/hapi";
import { CategoryModel } from "../model/category";

export async function list(request: Request, h: ResponseToolkit) {

    const categories = await CategoryModel.find({});

    return categories

}
