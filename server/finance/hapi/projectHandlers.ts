import { Request, ResponseToolkit } from "@hapi/hapi";
import { Project } from "../model/project";

export async function list(request: Request, h: ResponseToolkit) {
    const projects = await Project.find({});

    return projects.map(c => c.toObject())
}

export async function create(request: Request, h: ResponseToolkit) {

    const req = request.payload as { name: string }

    const project = new Project({
        name: req.name
    })

    project.save();

    return project.toJSON();
}

export async function update(request: Request, h: ResponseToolkit) {

    const req = request.payload as { name: string }

    const project = await Project.findById(request.params.id).orFail();
    project.name = req.name

    project.save();

    return project.toJSON();
}