import {Transform} from "node:stream"
import {pipeline} from "node:stream/promises"

const filter = async() => {
  const args = process.argv.slice(2)
  
  const patternIndex = args.indexOf("--pattern")

  if (patternIndex === -1 || patternIndex === args.length - 1) {
    console.error("Некорректно указаны CLI аргументы! Формат: --pattern <string>")
    process.exit(1)
  }

  const pattern = args[patternIndex + 1]

  class Filter extends Transform {
    buffer: any
    pattern: any
    constructor(pattern:any){
      super()
      this.buffer = ''
      this.pattern = pattern
    }

    override _transform(chunk:any, enc:any, cb:any){
      this.buffer += chunk.toString()
      const parts = this.buffer.split("\n")
      this.buffer = parts.pop()
      
      for (const line of parts) {
        if(line.includes(this.pattern)) this.push(line+"\n")
      }
      cb()
    }
    override _flush(cb:any){
      if (this.buffer && this.buffer.includes(this.pattern)){
        this.push(this.buffer + "\n")
      }
      cb()
    }
  }


  const filter = new Filter(pattern)

  await pipeline(
    process.stdin,
    filter,
    process.stdout
  )
};

filter();
