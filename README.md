# OpenGL Asteroid Scene

A C++/OpenGL scene featuring a textured asteroid, star-field background, procedural cloud shading, and flame effects.

## Contents

- `main.cpp` - scene setup, mesh loading, textures, lights, animation timing
- `shaders/` - GLSL shader programs for stars, clouds, terrain, skybox, alpha blending, and flame effects
- `obj/` - mesh assets used by the scene
- `tex/` - texture assets
- `cubemap/` - skybox images

## Build Notes

This project uses CMake and depends on the shared course/framework files referenced by `CMakeLists.txt`, including OpenGL/GLUT, Eigen, GLM, stb, tinyobjloader, and tinygltf.

On macOS, install the OpenGL helper libraries with:

```sh
brew install freeglut glew
```

Then build from the surrounding framework layout expected by `CMakeLists.txt`.
