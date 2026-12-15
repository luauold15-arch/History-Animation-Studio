"""Optional offline MakeHuman HM08 conversion. Run from the source data folder."""
import json
from collections import defaultdict
from pathlib import Path

import numpy as np


def unit(vector):
    return vector / np.linalg.norm(vector)


def extract(vertices, quads, mask):
    faces = quads[mask[quads].all(axis=1)]
    used, indices = np.unique(faces, return_inverse=True)
    triangles = indices.reshape(-1, 4)[:, [0, 1, 2, 0, 2, 3]]
    return dict(v=vertices[used].round(3).flatten().tolist(), f=triangles.flatten().tolist())


def read_mesh():
    vertices, groups = [], defaultdict(list)
    for line in Path("base.obj").read_text().splitlines():
        fields = line.split()
        if not fields:
            continue
        if fields[0] == "v":
            vertices.append(list(map(float, fields[1:])))
        if fields[0] == "g":
            group = fields[1]
        if fields[0] == "f":
            groups[group].append([int(x.split("/")[0]) - 1 for x in fields[1:]])
    return np.array(vertices), groups


def convert(role, targets):
    vertices, groups = read_mesh()
    for name, weight in targets:
        delta = np.loadtxt(name + ".target")
        vertices[delta[:, 0].astype(int)] += weight * delta[:, 1:]
    joints = {k[6:]: vertices[np.unique(f)].mean(axis=0)
              for k, f in groups.items() if k.startswith("joint-")}
    points = (vertices - joints["ground"]) * 10
    joints = {k: (x - joints["ground"]) * 10 for k, x in joints.items()}
    quads = np.array(groups["body"])
    q = points - [0, joints["l-eye"][1], joints["l-eye"][2]]
    face = extract(q, quads, (q[:, 1] > -13) & (abs(q[:, 0]) < 11))
    wrist = joints["l-hand"]
    z = unit(joints["l-finger-3-1"] - wrist)
    y = unit(np.cross(z, joints["l-finger-2-1"] - joints["l-finger-5-1"]))
    q = (points - wrist) @ np.array([np.cross(y, z), y, z]).T
    hand = extract(q, quads, (q[:, 2] > -3) & (abs(q[:, 0]) < 8) & (abs(q[:, 1]) < 7))
    out = Path(__file__).resolve().parents[1] / "cinema" / "assets" / (role + ".json")
    out.write_text(json.dumps(dict(face=face, hand=hand), separators=(",", ":")))


if __name__ == "__main__":
    convert("chief", [("caucasian-male-old", .54), ("caucasian-male-young", .46)])
    convert("clerk", [("african-male-young", .86), ("caucasian-male-young", .14)])
