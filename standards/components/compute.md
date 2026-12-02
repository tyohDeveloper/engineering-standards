# Compute and Rendering Components

Status: Draft (branch `proposal/language-and-environment-scope`). Not normative until approved and released. Language-independent component rule set linked from the [coding core](../coding-core.md). Bindings add short notes on toolchain and mechanisms only.

Covers neural networks, graphics rendering, vector compute and tuple processing. They share one rule base (`CK-n`); each has a short section of its own (`NN-n`, `GR-n`, `VC-n`, `TP-n`). Rules add to the core rules and never weaken one. Departures are recorded under C-27.

These rules apply now to compute components in any application, which declares `compute = interactive`. They extend profiles §3.8. `compute = kernel` stays reserved for deliverables that are themselves standalone numerical kernels (profiles §1); a compute component inside an application does not need it.

## Common rules

**CK-1 Scope.** A compute component is code whose main job is bulk numeric or data-parallel work: defining, training or running neural networks; rendering raster or vector graphics, including shaders; vector, SIMD or GPU compute; and tuple processing (relational, columnar or stream operations over records). Check: the role-mapping document lists each compute component.

**CK-2 Kernels are PURE; devices are ports.** Kernel modules take typed inputs (typed arrays, tensors, columnar batches, scene descriptions) and return typed results with no I/O (C-3). Selecting and driving a device or backend (CPU, GPU, NPU, SIMD width) is PLATFORM-AMBIENT behind the `Compute` port (profiles §3.6), chosen by CONTROLLER. Check: the host binding's import-direction rules.

**CK-3 A reference implementation is the oracle.** Every kernel has a plain CPU implementation that is the test oracle. Accelerated backends are tested against it. Check: a test per backend compares it with the reference.

**CK-4 Precision and determinism are declared.** Each kernel declares its numeric types, its determinism level (`bit-exact`, `tolerance-bounded` or `statistical`) and, unless `bit-exact`, its tolerance (absolute, relative or ULP). Tests use fixed inputs and check the declared level. Check: the declaration is present in the kernel's documentation; tests reference it.

**CK-5 Open standards first.** This is a preference, applied where practical. Prefer open, multi-vendor standards:

| Concern | Preferred open standards |
|---|---|
| GPU graphics and compute, HTML5 | [WebGPU](https://www.w3.org/TR/webgpu/) and WGSL (W3C); WebGL 2 as the fallback |
| GPU graphics and compute, native | [Vulkan](https://www.khronos.org/vulkan/), SPIR-V, [OpenCL](https://www.khronos.org/opencl/), [SYCL](https://www.khronos.org/sycl/) (Khronos); WebGPU through a native implementation |
| Neural model interchange | [ONNX](https://onnx.ai/) |
| Columnar tuples | [Apache Arrow](https://arrow.apache.org/) in memory, [Apache Parquet](https://parquet.apache.org/) on disk |
| Vector and 3D assets | [SVG](https://www.w3.org/TR/SVG2/) (W3C), [glTF](https://www.khronos.org/gltf/) (Khronos) |

Vendor-specific environments (for example CUDA, Metal, Core ML, DirectX, TensorRT) are permitted as `Compute` port implementations. Each is recorded with its reason as a port substitution (profiles §3.6), not as an exception, and an open-standard or CPU path stays available for the same port. On Apple platforms, Metal is reached through a portable layer (a native WebGPU implementation or a Vulkan layer) where practical. Check: adoption record `profile.ports[]` for `Compute`; review.

**CK-6 Capabilities are detected at run time.** The application detects the available backend at run time and follows a declared fallback chain (for example WebGPU, then WebGL 2, then CPU). A missing accelerator is a slower path or a clear message, never a crash or a blank view. Check: a test or e2e run with the accelerator disabled.

**CK-7 Compute artifacts are DATA.** Shaders, model weights, compiled kernels and lookup tables are versioned files with a content hash, a metadata record carrying `schemaVersion`, and provenance (source, license, and the producing run where there is one) (C-14, C-49). Generated artifacts are never hand-edited; generators are pinned and outputs regenerated and diffed in CI (C-30). Check: a build-time hash and metadata check.

**CK-8 Licenses cover weights, datasets and asset libraries.** Model weights, training datasets, shader libraries and asset packs appear in the license inventory (C-26). Weights under non-permissive or use-restricted licenses are recorded with their terms. Check: the license inventory.

**CK-9 Budgets are declared.** Each compute component declares its memory budget on the device and, for shipped artifacts, its size baseline (C-21). Large weights or assets are `Blobs`, subject to the delivery profile; `single-file` cannot fetch them. Check: review; the C-21 check.

**CK-10 Native kernels follow the unsafe-code rules.** Kernels in C or C++, or reached through FFI, follow the [memory-unsafe code rules](memory-unsafe-code.md); Rust kernels follow RS-4 and RS-5. Check: per those rule sets.

**CK-11 Acceleration is measured.** An accelerated backend is added only with a recorded benchmark on fixed inputs that shows the need, as with JSON indexes (profiles §3.2). Check: the benchmark is committed alongside the backend.

## Neural networks

**NN-1** Model architecture is code; hyperparameters and training configuration are DATA with `schemaVersion`.

**NN-2** Training is reproducible from a recorded script: seeds, dataset versions by hash, a locked environment, and recorded hardware. Training runs in the `tooling` or `analysis` class, and the trained model enters an application as DATA (CK-7). Metrics carry a declared tolerance, because training on different hardware is not bit-identical.

**NN-3** Exported models use ONNX where the model's operators are supported; any other format is recorded with its reason (CK-5).

**NN-4** Inference runs through the `Compute` port. The model file's hash is checked at load. Inputs and outputs are validated against declared shapes and types (C-15).

**NN-5** Evaluation uses a fixed, versioned held-out set. Metrics are recorded per model version, and a regression beyond a declared threshold blocks release.

**NN-6** Training-data provenance and licenses are recorded. Personal data is not used without a recorded basis.

## Graphics

**GR-1** Renderers draw state. Scene descriptions are produced by PURE or STATE; the renderer performs no domain calculation (C-5).

**GR-2** Shaders are single-sourced where possible: WGSL for WebGPU, and GLSL or SPIR-V for Vulkan. Translation between shader languages uses pinned tools, and translated output is never hand-edited.

**GR-3** Rendering is tested by comparing images with reference images under a declared per-pixel tolerance. CI runs these tests on a software renderer so results do not depend on the runner's GPU.

**GR-4** Vector graphics interchange uses SVG; paths and styles are data. Text is shaped through the platform or a maintained shaping library, never by hand.

**GR-5** Content drawn to a canvas or GPU surface carries a text alternative where it conveys information (pending the accessibility rules).

## Vector compute

**VC-1** SIMD code uses the binding's portable SIMD abstraction (for example WASM SIMD in HTML5 targets), with a scalar fallback that is the CK-3 reference.

**VC-2** Data layout (array-of-structs or struct-of-arrays, alignment, stride) is declared at the kernel interface; interfaces use typed arrays or slices (profiles §3.8, RS-4).

**VC-3** Fast-math and reassociation compiler options are prohibited in `bit-exact` kernels, and permitted in `tolerance-bounded` kernels only when the declared tolerance covers them.

## Tuple processing

**TP-1** Tuples are records in relations, batches or streams. Their schemas are declared and validated at boundaries (C-15). Apache Arrow is the in-memory interchange for columnar batches, Parquet the file format, and JSON lines with `schemaVersion` the format for small exchanges.

**TP-2** Operators are PURE. Streaming operators declare their ordering, windowing and late-data semantics. Writes are idempotent or keyed (profiles §3.8).

**TP-3** Filtering, joining and aggregating data held in the application's store run as queries in the MODEL. An in-memory or embedded analytical engine is a recorded `Compute` or `Store` port implementation.

**TP-4** Null handling, ordering and duplicate semantics are declared, and ordering invariants are tested (C-48).
