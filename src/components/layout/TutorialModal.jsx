import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TUTORIAL_DATA = {
  1: {
    title: "JVM 메모리 구조 기초",
    concept: "자바 프로그램이 실행되면 JVM은 메모리를 크게 3가지 구역으로 나눕니다.\n1. Method Area: 클래스 구조, 메소드, 정적(static) 변수 보관\n2. Stack Area: 현재 실행 중인 메소드의 지형 변수 보관 (잠시 쓰이고 사라짐)\n3. Heap Area: 모든 객체(Object) 엔티티가 저장되는 거대한 창고. GC의 주요 사냥터!",
    mission: "화면 위에서 떨어지는 데이터 블록들을 성격에 맞게 3개의 구역(Method, Stack, Heap)에 드래그하여 정확히 배치하세요."
  },
  2: {
    title: "도달성 (Reachability)",
    concept: "GC는 힙에 있는 객체 중 '누군가 아직 쓰고 있는가?'를 판단합니다.\n그 기준이 바로 도달성(Reachability)입니다. Stack 영역의 지역 변수(GC Root)로부터 참조선이 이어져 있다면 Live 객체, 연결선이 완전히 끊어졌다면 더 이상 쓸모없는 Garbage로 간주합니다.",
    mission: "GC Root와 연결되지 않은, 우주에 고립된 객체(Unreachable)를 찾아 클릭하여 마크하세요. 살아있는 객체를 누르면 페널티!"
  },
  3: {
    title: "Mark & Sweep 마스터",
    concept: "가장 기본적이고 원시적인 GC 알고리즘입니다.\nMark 단계에서 참조 트레킹을 통해 살아있는 객체를 스캔하여 식별하고,\nSweep 단계에서 마킹되지 않은 억울한 객체들을 메모리에서 완전히 쓸어버립니다.",
    mission: "Mark 단계(녹색 불빛)가 켜졌을 때 살아있는 객체를 확인하고, 불리하게 남은 죽은 객체를 손수 클릭하여 Sweep(제거) 하세요. 시간 내에 치우지 못하면 OOM 발생!"
  },
  4: {
    title: "메모리 단편화와 Compact",
    concept: "Mark & Sweep을 반복하다 보면 듬성듬성 빈 공간이 생깁니다. 이를 메모리 단편화(Fragmentation)라고 합니다.\n이대로 두면 큰 객체를 할당할 공간이 부족해지므로, 객체들을 한쪽으로 빽빽하게 밀어넣는 압축(Compaction) 작업이 필요합니다.",
    mission: "파편화되어 비어있는 공백을 메우기 위해 살아있는 네모 블록들을 빈 칸으로 드래그하여 하나의 연속적인 덩어리로 만드세요."
  },
  5: {
    title: "세대별 GC: Minor GC 와 Survivor",
    concept: "대부분의 객체는 금방 죽습니다(Weak Generational Hypothesis).\n따라서 처음 생긴 객체는 Young 영역(Eden)에 모아둡니다. Eden이 꽉 차면 멈추고(STW), 가벼운 Minor GC가 발생합니다. 살아남은 객체는 Survivor 0이나 1로 핑퐁하며 이동합니다.",
    mission: "Eden 구역이 가득 차면 Minor GC가 발동됩니다! 살아있는 초록 객체만 현재 활성화된(Active) Survivor 구역으로 재빨리 옳긴 후 GC를 끝내세요."
  },
  6: {
    title: "객체의 나이(Aging)와 승격(Promotion)",
    concept: "Survivor 구역에서 여러 번의 Minor GC를 겪으며 살아남은 객체는 나이(Age)를 먹게 됩니다.\n나이가 특정 임계치(MaxTenuringThreshold)를 넘기면 더 이상 어린애가 아니라고 판단, 더욱 큰 보관함인 Old Generation으로 승격(Promotion) 시킵니다.",
    mission: "Survivor 영역에서 객체들이 나이를 먹어갑니다. 나이가 Max(3)에 도달한 객체를 클릭하여 올드 영역으로 무사히 승격시키세요."
  },
  7: {
    title: "Card Table (카드 테이블)",
    concept: "Minor GC는 Young 영역만 검사해야 정상입니다. 하지만 만약 Old 영역의 늙은 객체가 Young 영역의 젊은 객체를 참조하고 있다면 어떻게 할까요?\n이 연결을 추적하는 것이 Card Table입니다. Card Table에 체크된 부분을 통해 GC Root가 아니어도 예외적으로 살아남아야 할 객체를 식별합니다.",
    mission: "Young 영역의 객체 중에서 'GC Root가 가리키는 객체'와 'Card Table이 찝어준 객체' 두 가지를 살아남을 객체로 정확히 마킹하세요."
  },
  8: {
    title: "Major GC 와 Stop-The-World",
    concept: "Old Generation마저 객체로 꽉 차게 되면 최후의 수단인 Major GC (또는 Full GC)가 발동됩니다.\n이때 전체 힙 공간을 청소해야 하므로 작업이 오래 걸리며, JVM의 다른 모든 스레드(애플리케이션 동작)가 일시 정지하는 현상인 Stop-The-World(STW)가 눈에 띄게 발생합니다.",
    mission: "Old 영역 게이지가 OOM에 도달하기 직전 MAJOR GC 버튼을 누르세요! 뼈저린 STW로 화면이 몇 초간 정지하며 모든 제어권을 잃게 됩니다."
  },
  9: {
    title: "GC 무기 (알고리즘) 선택",
    concept: "애플리케이션 환경에 맞춰 가장 적절한 무기를 골라야 합니다.\n처리량이 중요한지(Throughput), 멈추는 시간(Latency/Pause)을 극한으로 줄여야 하는지 트레이드오프를 맞추는 것이 GC 튜닝의 핵심입니다.",
    mission: "제시되는 운영 시나리오를 읽고 Serial, Parallel, G1, ZGC 중 최적의 GC 알고리즘을 선택하여 장착하세요."
  },
  10: {
    title: "마스터 튜닝의 길",
    concept: "쏟아지는 OOM의 압박 속에서 가장 오래 생존하는 자바 튜닝 서바이벌입니다.\n힙 크기를 늘리면 여유가 생기지만 GC 시 STW 정지 시간이 늘어납니다. 반대로 힙이 적거나 ZGC를 쓰면 짧게 자주 정리합니다. 트래픽 상황에 맞춰 튜닝파라미터를 능동적으로 흔드세요.",
    mission: "실시간으로 터져 나오는 쓰레기 객체들! 패널의 MAX HEAP SIZE와 GC ALGORITHM을 적절히 교체하며 데스 스파이럴(Death Spiral)을 피해 45초간 생존하세요."
  }
};

const TutorialModal = ({ level, onAcknowledge }) => {
  const data = TUTORIAL_DATA[level];
  
  if (!data) return null; // If no tutorial for level 11+, etc.

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(5, 5, 20, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}
      >
        <motion.div
          initial={{ y: 50, scale: 0.9, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{
            background: 'var(--bg-panel)',
            border: '2px solid var(--neon-cyan)',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.2)',
            padding: '40px',
            maxWidth: '650px',
            width: '90%',
            borderRadius: '8px',
            position: 'relative'
          }}
        >
          <div style={{ position: 'absolute', top: -15, left: 20, background: 'var(--bg-dark)', padding: '0 10px', color: 'var(--neon-green)', fontWeight: 'bold' }}>
            [SYSTEM DATABANK]
          </div>
          
          <h2 className="glow-text-cyan" style={{ fontSize: '2rem', marginBottom: '20px', borderBottom: '1px solid var(--border-cyan)', paddingBottom: '10px' }}>
            LEVEL {level}: {data.title}
          </h2>
          
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ color: 'var(--neon-pink)', marginBottom: '10px' }}>THEORY</h3>
            <p style={{ color: 'var(--text-main)', lineHeight: '1.6', fontSize: '1.1rem', whiteSpace: 'pre-line' }}>
              {data.concept}
            </p>
          </div>
          
          <div style={{ marginBottom: '30px', padding: '15px', background: 'rgba(0, 255, 255, 0.05)', borderLeft: '4px solid var(--neon-cyan)' }}>
            <h3 style={{ color: 'var(--neon-cyan)', marginBottom: '10px' }}>MISSION OBJECTIVE</h3>
            <p style={{ color: 'var(--text-main)', lineHeight: '1.5', fontSize: '1rem' }}>
              {data.mission}
            </p>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button 
              className="cyber-btn"
              onClick={onAcknowledge}
              style={{ padding: '15px 40px', fontSize: '1.2rem', boxShadow: 'inset 0 0 10px rgba(0,255,255,0.5)' }}
            >
              MISSION START
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TutorialModal;
