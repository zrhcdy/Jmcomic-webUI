import { ServerSpeedTester } from "./ServerSpeedTester.js"
import { setting } from "./Setting.js"

export class SwitchServerBtnManager{
    switchServerDom
    menuDom
    titleDom
    serverBtnDoms
    serverNames
    speedTester
    speedTestBtnDom
    testing=false
    constructor(){
        this.switchServerDom=document.querySelector(".switch-server")
        this.titleDom=this.switchServerDom.querySelector("span")
        this.menuDom=this.switchServerDom.querySelector(".sh-sr-cr")
        this.serverBtnDoms=this.menuDom.querySelectorAll(".server-name")
        this.serverNames=[...this.serverBtnDoms].map((dom)=>dom.textContent)
    }
    init(){
        this.#initSpeedTest()
        this.#addEvent()
        setting.using_imgserver_index.forEach((v)=>{
            this.setServer(v)
        })
        this.setTitle()
        this.#applyHideServerSwitch()
    }
    #initSpeedTest(){
        this.speedTester=new ServerSpeedTester()
        this.speedTestBtnDom=document.createElement("div")
        this.speedTestBtnDom.className="server-speed-test"
        this.speedTestBtnDom.textContent="快捷测速"
        this.menuDom.prepend(this.speedTestBtnDom)
        this.menuDom.style.setProperty("--sh-sr-height",`${this.menuDom.scrollHeight}px`)
        this.speedTestBtnDom.addEventListener("click",()=>this.runSpeedTest())
    }
    async runSpeedTest(){
        if(this.testing)return
        this.testing=true
        this.speedTestBtnDom.textContent="测速中…"
        this.speedTestBtnDom.classList.add("testing")
        this.#resetSpeedResult()
        let bestTime=Infinity
        try{
            const results=await this.speedTester.test((result)=>{
                bestTime=this.#showSpeedResult(result,bestTime)
            })
            this.speedTestBtnDom.textContent=results.some((result)=>result.success)?"重新测速":"测速失败"
        }catch(error){
            this.speedTestBtnDom.textContent="测速失败"
        }finally{
            this.testing=false
            this.speedTestBtnDom.classList.remove("testing")
        }
    }
    #resetSpeedResult(){
        this.serverBtnDoms.forEach((dom,index)=>{
            dom.classList.remove("fastest","failed")
            dom.textContent=this.serverNames[index]
        })
    }
    #showSpeedResult(result,bestTime){
        const dom=this.serverBtnDoms[result.index]
        if(!dom)return bestTime
        if(!result.success){
            dom.classList.add("failed")
            this.#setSpeedText(dom,` ${result.error}`)
            return bestTime
        }
        this.#setSpeedText(dom,` ${Math.round(result.time)}ms`)
        if(result.time>=bestTime)return bestTime
        this.serverBtnDoms.forEach((item)=>item.classList.remove("fastest"))
        dom.classList.add("fastest")
        return result.time
    }
    #setSpeedText(dom,text){
        let timeDom=dom.querySelector(".speed-ms")
        if(!timeDom){
            timeDom=document.createElement("span")
            timeDom.className="speed-ms"
            dom.appendChild(timeDom)
        }
        timeDom.textContent=text
    }
    #addEvent(){
        // 检查按钮数量是否匹配
        if(this.serverBtnDoms.length!==setting.totalServerCount)return
        
        this.switchServerDom.addEventListener("click",(e)=>{
            if(this.menuDom.contains(e.target))return
            this.switchServerDom.classList.toggle("active")
        })
        for(let i=0;i<setting.totalServerCount;i++){
            this.serverBtnDoms[i].addEventListener("click",()=>{
                if(setting.using_imgserver_index.includes(i.toString())) {
                    if(setting.using_imgserver_index.length===1)return
                    this.removeServer(i)
                    setting.setOption("using_imgserver_index",setting.using_imgserver_index.filter((v)=>Number(v)!==i))
                }else{
                    this.setServer(i)
                    setting.setOption("using_imgserver_index",setting.using_imgserver_index.concat([i.toString()]))
                }
                this.setTitle()
            })
        }
    }
    setServer(index){
        this.serverBtnDoms[index].classList.add("active")
    }
    removeServer(index){
        this.serverBtnDoms[index].classList.remove("active")
    }
    setTitle(){
        this.titleDom.textContent=`${setting.using_imgserver_index.length>2?"...":setting.using_imgserver_index.map((v)=>1+Number(v)).join(" & ")}`
    }
    #applyHideServerSwitch(){
        if(setting.hide_server_switch==="on"){
            this.switchServerDom.style.display="none"
        }
    }
}