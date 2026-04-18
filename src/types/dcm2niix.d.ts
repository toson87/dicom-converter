declare module '@niivue/dcm2niix' {
  export class Processor {
    f(value: string): this
    z(value: string): this
    b(value: string): this
    m(value: string): this
    i(value: string): this
    x(value: string): this
    run(): Promise<File[]>
  }

  export class Dcm2niix {
    worker: Worker | null
    init(): Promise<boolean>
    input(files: File[] | FileList): Processor
  }
}
